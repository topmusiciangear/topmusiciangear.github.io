import json,io
p=json.load(io.open('data/products.json',encoding='utf-8'))
# show first few products and their keys
for x in p[:3]:
    print(x['id'], list(x.keys()))