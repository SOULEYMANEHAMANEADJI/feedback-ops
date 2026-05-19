"""Project settings entrypoint.

This module keeps the historical ``config.settings`` import path stable while
splitting the real configuration into ``settings_base`` and ``settings_local``.
"""

from .settings_local import *  # noqa: F401,F403
