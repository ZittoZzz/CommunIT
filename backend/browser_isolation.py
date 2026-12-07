"""Linux launcher: parent death kills the namespace and detached descendants."""
import ctypes
import os
from pathlib import Path
import signal
import sys


def arm_parent_death(parent):
    # PR_SET_PDEATHSIG. Checking PPID afterward closes the parent-death race.
    if ctypes.CDLL(None, use_errno=True).prctl(1, signal.SIGKILL, 0, 0, 0) != 0:
        raise OSError('Unable to bind public renderer lifetime to its parent')
    if os.getppid() != parent:
        raise OSError('Public renderer parent exited')


def main():
    parent, unshare, node, script = sys.argv[1:]
    arm_parent_death(int(parent))
    if not all(Path(value).is_absolute() for value in (unshare, node, script)):
        raise ValueError('Renderer executables require absolute paths')
    os.execv(unshare, [unshare, '--user', '--map-root-user', '--net', '--pid', '--fork',
                      '--kill-child=KILL', '--', node, script])


if __name__ == '__main__':
    main()
