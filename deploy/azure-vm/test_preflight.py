"""Guard checks use temporary files; no app, real database or service is started."""
import importlib.util
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

SPEC = importlib.util.spec_from_file_location('vm_preflight', Path(__file__).with_name('preflight.py'))
preflight = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(preflight)


class ConfigurationTests(unittest.TestCase):
    def config(self):
        values = preflight.read_environment(Path(__file__).with_name('communit.env.example'))
        values.update(COMMUNIT_MIGRATION_REVIEWED='1', COMMUNIT_PUBLIC_ORIGIN='https://communit.vercel.app')
        return values

    def test_example_fails_before_runtime_checks(self):
        values = preflight.read_environment(Path(__file__).with_name('communit.env.example'))
        errors = preflight.configuration_errors(values)
        self.assertTrue(any('Migration' in error for error in errors))
        self.assertTrue(any('origin' in error for error in errors))

    def test_collector_has_a_separate_gate(self):
        values = self.config()
        self.assertEqual(preflight.configuration_errors(values), [])
        self.assertEqual(preflight.configuration_errors(values, collector=True),
                         ['Collector activation is not configured.'])
        values['COMMUNIT_COLLECTION_APPROVED'] = '1'
        self.assertEqual(preflight.configuration_errors(values, collector=True), [])

    def test_manual_fetch_local_analytics_and_missing_overlay_fail(self):
        for key, value in [('CTF_ENABLE_MANUAL_FETCH', '1'), ('COMMUNIT_ANALYTICS_ALLOW_LOCAL', '1'),
                           ('CTF_LEARNING_REVIEW_DATABASE', '/var/lib/communit/listings/overlay.sqlite3')]:
            with self.subTest(key=key):
                values = self.config()
                values[key] = value
                self.assertTrue(preflight.configuration_errors(values))
        values = self.config()
        del values['CTF_LEARNING_REVIEW_DATABASE']
        self.assertTrue(preflight.configuration_errors(values))

    def test_origin_requires_exact_public_https_origin(self):
        for origin in ['http://communit.vercel.app', 'https://localhost', 'https://127.0.0.1',
                       'https://10.0.0.5', 'https://communit.vercel.app/',
                       'https://communit.vercel.app/path', 'https://user:password@communit.vercel.app',
                       'https://communit.vercel.app?key=secret', 'https://communit.vercel.app:bad',
                       'https://communit.vercel.app:443', 'HTTPS://communit.vercel.app',
                       'https://COMMUNIT.VERCEL.APP', 'HTTPS://COMMUNIT.VERCEL.APP']:
            with self.subTest(origin=origin):
                values = self.config()
                values['COMMUNIT_PUBLIC_ORIGIN'] = origin
                errors = preflight.configuration_errors(values)
                self.assertTrue(any('origin' in error for error in errors))
                self.assertNotIn(origin, ' '.join(errors))

    def test_identical_files_and_existing_hardlinks_fail(self):
        values = self.config()
        values['COMMUNIT_ANALYTICS_DATABASE'] = values['CTF_DATABASE']
        self.assertTrue(any('separate files' in error for error in preflight.configuration_errors(values)))
        with tempfile.TemporaryDirectory() as temp:
            first = Path(temp) / 'first'
            second = Path(temp) / 'second'
            first.write_text('disposable test fixture')
            second.hardlink_to(first)
            values['CTF_DATABASE'] = str(first)
            values['COMMUNIT_ANALYTICS_DATABASE'] = str(second)
            self.assertTrue(any('separate files' in error for error in preflight.configuration_errors(values)))

    def test_shell_syntax_and_duplicates_are_never_evaluated(self):
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / 'settings'
            for content in ['KEY=$(touch sentinel)', 'KEY=`touch sentinel`', 'KEY=one\nKEY=two', 'KEY="quoted"']:
                path.write_text(content)
                with self.assertRaises(ValueError):
                    preflight.read_environment(path)

    def test_repository_storage_is_rejected(self):
        values = self.config()
        values['CTF_DATABASE'] = str(preflight.ROOT / 'data/ctfinder.sqlite3')
        self.assertTrue(any('outside the application checkout' in error
                            for error in preflight.configuration_errors(values)))

    def test_submission_path_is_explicit_private_and_separate(self):
        for value in ('', 'queue.sqlite3', '/var/lib/communit/listings/queue.sqlite3',
                      str(preflight.ROOT / 'data/queue.sqlite3')):
            with self.subTest(value=value):
                values = self.config()
                values['COMMUNIT_SUBMISSIONS_DATABASE'] = value
                self.assertTrue(preflight.configuration_errors(values))
        for key in ('CTF_DATABASE', 'CTF_SOURCES', 'COMMUNIT_OWNER_CONFIG', 'COMMUNIT_ANALYTICS_DATABASE'):
            values = self.config()
            values['COMMUNIT_SUBMISSIONS_DATABASE'] = values[key]
            self.assertTrue(any('separate files' in e for e in preflight.configuration_errors(values)))
        values = self.config()
        del values['COMMUNIT_SUBMISSIONS_DATABASE']
        self.assertTrue(preflight.configuration_errors(values))

    def test_private_storage_rejects_symlink_and_hardlink_aliases(self):
        with tempfile.TemporaryDirectory() as temp:
            first, second = Path(temp) / 'first', Path(temp) / 'second'
            first.write_bytes(b'SQLite format 3\0')
            values = self.config()
            values['COMMUNIT_SUBMISSIONS_DATABASE'] = str(second)
            second.symlink_to(first)
            self.assertTrue(any('symbolic links' in e for e in preflight.configuration_errors(values)))
            second.unlink()
            second.hardlink_to(first)
            values['COMMUNIT_ACCOUNTS_ENABLED'] = '1'
            values['COMMUNIT_ACCOUNTS_DATABASE'] = str(first)
            self.assertTrue(any('separate files' in e for e in preflight.configuration_errors(values)))

    def test_submission_runtime_storage_checks_do_not_initialize_database(self):
        with tempfile.TemporaryDirectory() as temp:
            directory = Path(temp)
            directory.chmod(0o700)
            path = directory / 'submissions.sqlite3'
            self.assertEqual(preflight.submission_storage_errors(path), [])
            self.assertFalse(path.exists())
            path.write_bytes(b'SQLite format 3\0')
            path.chmod(0o600)
            self.assertEqual(preflight.submission_storage_errors(path), [])
            path.chmod(0o644)
            self.assertTrue(preflight.submission_storage_errors(path))
            path.chmod(0o600)
            path.write_text('not sqlite')
            self.assertTrue(preflight.submission_storage_errors(path))
            directory.chmod(0o755)
            self.assertTrue(preflight.submission_storage_errors(path))
            directory.chmod(0o700)
            path.write_bytes(b'SQLite format 3\0')
            with patch.object(preflight.os, 'access', return_value=False):
                self.assertTrue(preflight.submission_storage_errors(path))

    def test_collector_does_not_inspect_private_storage(self):
        values = self.config()
        values['COMMUNIT_COLLECTION_APPROVED'] = '1'
        original = Path.is_symlink
        def guarded(path):
            if str(path).startswith('/var/lib/communit/owner'):
                raise PermissionError('collector cannot inspect private storage')
            return original(path)
        with patch.object(Path, 'is_symlink', guarded):
            self.assertEqual(preflight.configuration_errors(values, collector=True), [])


if __name__ == '__main__':
    unittest.main()
