# gopichand-reddy.github.io

My personal site: an anime-style resume you can query with SQL. **[Open it](https://gopichand-reddy.github.io/)**

![The site](site/images/preview.jpg)

Click a question or write your own query, for example:

```sql
SELECT skill, used_in
FROM skills
WHERE area = 'Healthcare'
```

| File | Purpose |
|---|---|
| `site/data.js` | Resume content as tables, plus the suggested questions |
| `site/sql.js` | Small SQL engine: `WHERE`, `LIKE`, `GROUP BY`, `ORDER BY`, `LIMIT`, `COUNT(*)` |
| `site/app.js` | Connects the console to the page |
| `tests/sql.test.mjs` | Engine tests, including helpful messages for mistakes |

After changing a file in `site`, raise its `?v=` number where it is linked, so returning visitors get the new copy.

Run `npm test` for the tests, or `python -m http.server --directory site` to open the site locally. Pushing to `main` tests and deploys it.
