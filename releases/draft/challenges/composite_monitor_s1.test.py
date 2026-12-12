import ast
import math

VAR = "d"
POINTS = [[0.5887,0.8910105013178988],[0.6789,0.7311190772091078],[0.765,0.6171810871027668],[0.8511,0.5289422796455502],[0.9413,0.45603485858952775]]
FUNCS = {'sqrt': math.sqrt, 'exp': math.exp, 'log': math.log}
OK = (ast.Expression, ast.BinOp, ast.UnaryOp, ast.Add, ast.Sub, ast.Mult, ast.Div, ast.Pow,
      ast.USub, ast.UAdd, ast.Constant, ast.Name, ast.Load, ast.Call)

mod = ast.parse(SUBMISSION.strip())
assert len(mod.body) == 1, 'expected one expression'
stmt = mod.body[0]
if isinstance(stmt, ast.Assign) and len(stmt.targets) == 1:
    node = stmt.value
else:
    assert isinstance(stmt, ast.Expr), 'expected an expression'
    node = stmt.value
tree = ast.Expression(node)
for n in ast.walk(tree):
    assert isinstance(n, OK), 'disallowed syntax: %s' % type(n).__name__
    if isinstance(n, ast.Constant):
        assert type(n.value) in (int, float), 'non-numeric constant'
    if isinstance(n, ast.Name):
        assert n.id == VAR or n.id in FUNCS, 'unknown name: %s' % n.id
    if isinstance(n, ast.Call):
        assert isinstance(n.func, ast.Name) and not n.keywords, 'disallowed call'
code = compile(tree, '<answer>', 'eval')
for x, want in POINTS:
    got = float(eval(code, {'__builtins__': {}}, dict(FUNCS, **{VAR: x})))
    assert abs(got - want) <= 1e-6 * abs(want) + 1e-9, 'at %s=%r: %r != %r' % (VAR, x, got, want)
