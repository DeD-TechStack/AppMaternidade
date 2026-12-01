import os, signal
for p in (8952, 58620):
    try:
        os.kill(p, signal.SIGTERM)
        print('killed', p)
    except OSError as e:
        print('fail', p, e)
