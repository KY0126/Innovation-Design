import importlib, json, gen
importlib.reload(gen)
import defs
out={}
for k,v in defs.P.items():
    gen.plan(v); L=gen.LAST
    out[k]=dict(rooms=v['rooms'],walls=L['walls'],X=L['X'],doors=[d['span'] for d in v['doors']],wins=v.get('wins',[]),furn=v['furn'])
json.dump(out,open('plans.json','w'))
print({k:len(o['walls']) for k,o in out.items()})
