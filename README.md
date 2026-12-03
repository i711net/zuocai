# 家常速成厨房

中餐、韩餐家常快手菜谱网站，纯静态页面，可以直接部署到 Cloudflare Pages。

## 文件结构

```
index.html          页面和全部交互
data/subs.js        材料替代表
data/index.js       首页索引（自动生成，不要手改）
recipes/<id>.js     每道菜一个文件
tools/build.js      检查菜谱数据并生成索引
```

## 加一道新菜

1. 复制 `recipes/` 里任意一个文件，改名为新的 id，例如 `recipes/kimchi-udon.js`。文件名必须和里面的 `id` 一样，只用英文小写字母、数字和连字符。
2. 修改里面的内容，各字段说明如下。
3. 运行 `node tools/build.js`。它会检查数据，没有问题就重新生成 `data/index.js`。
4. 把改动推到 GitHub，Cloudflare Pages 会自动更新。

## 字段说明

| 字段 | 说明 |
|---|---|
| `n` | 菜名 |
| `k` | 菜系：`中餐` / `韩餐` |
| `main` | 主料：`猪肉` `牛肉` `鸡肉` `海鲜` `鸡蛋` `豆制品` `蔬菜` `米面` |
| `way` | 做法：`炒` `炖煮` `煎炸` `凉拌` `蒸` `主食` |
| `m` / `lv` / `sv` | 分钟数、难度、几人份 |
| `tags` | 标签。`快手` `下饭` `汤` `小菜` `面食` 会出现在首页的筛选里 |
| `pl` | 成品图：`[颜色, 形状, 数量]` 的列表 |
| `ing` | 用料：`[名称, 用量(null=适量), 单位, 是否调料0/1, 可省略0/1, 替代key]` |
| `st` | 步骤：`{t:标题, d:说明, v:器具, f:火力1-3, s:秒数, cue:状态提示, liq:汤色, it:[...图形]}` |
| `tip` / `fail` | 小窍门、失败原因 |

- 器具 `v` 可选：`board`（砧板）、`wok`（炒锅）、`pot`（汤锅）、`bowl`（碗）、`plate`（盘子）。
- 形状可选：`cube dot strip ring tri blob egg egg2 noodle leaf roll roll2 disc tree`。在 `plate` 里还可以用 `liq` 画汤汁。
- 替代 key 必须是 `data/subs.js` 里已有的。没有的话，先在那里加一条：`key:{n:名称, c:分类, a:[[替代品, 用法, 接近度1-5]]}`。
