import traceback
try:
    exec(open('analyzer.py', encoding='utf-8').read())
except Exception as e:
    traceback.print_exc()
