// ==UserScript==
// @name         HentaiVerse sell Materials
// @desc         一键售卖材料
// @version      2026.12.19
// @icon         https://hentaiverse.org/y/favicon.png
// @supportURL   https://forums.e-hentai.org/index.php?showtopic=291628
// @match        https://hentaiverse.org/?s=Bazaar&ss=mk&screen=browseitems&filter=ma
// @match        https://hentaiverse.org/?s=Bazaar&ss=mk&screen=sellorders&filter=ma
// ==/UserScript==

const el = document.createElement('button');
// el.innerText = 'Sell Materials';
el.innerText = '出售材料';
el.onclick = async () => {
    el.disabled = true;
    el.innerText = '出售中...';
    const dp = new DOMParser;
    let result = ['更新出售订单:'];
    let credit = 0;
    for (const [itemid, itemname, default_price] of [
        // Add/Remove the item ID and name of thophies you want to sell/not sell
        // [60001, 'Low-Grade Cloth', 20],
        [60002, 'Mid-Grade Cloth', 454],
        [60003, 'High-Grade Cloth', 4360],
    ]) {
        el.innerText = `出售 ${itemname} (获取库存)`;
        const url = `https://hentaiverse.org/?s=Bazaar&ss=mk&screen=browseitems&filter=ma&itemid=${itemid}`;
        const r = await fetch(url).then(r => r.text());
        const d = dp.parseFromString(r, 'text/html');
        const token = d.querySelector('#market_itemsell input[name="marketoken"]').value;
        console.log(d.getElementById('market_iteminfo').innerText)
        let regExpExecArray = /You have (\d+) available to sell\./g.exec(d.getElementById('market_iteminfo').innerText);
        if(!regExpExecArray) {
            regExpExecArray = /库存 (\d+)\./g.exec(d.getElementById('market_iteminfo').innerText);
        }
        const count = parseInt(regExpExecArray[1]);
        const countCurrent = parseInt(d.getElementById('sellorder_batchcount').value);
        // 没有库存就跳过
        if (!count || count === countCurrent) continue;
        // #market_itembuy  -> Market Bid price, sell immediately
        // #market_itemsell -> Market Ask price, you need to wait for a while but the price is a bit higher
        // 市场出价
        const marketSell_price = parseInt(
            d.querySelector('#market_itemsell .market_itemorders table tr:nth-child(2) td:nth-child(2)')
                .innerText
                .replaceAll(',', '')
                .replaceAll(' C', '')
        );
        // console.log(d.querySelector('#market_itemsell .market_placeorder tr:nth-child(2) td:nth-child(2) input:nth-child(2)'))
        // 你的出价
        let price = parseInt(
            d.querySelector('#market_itemsell .market_placeorder tr:nth-child(2) td:nth-child(2) input:nth-child(2)')
                .value
        );
        console.log(itemid, itemname, token, count, marketSell_price, price);
        // 如果没有出价，也设置了默认价格，就用默认价格
        if(!price && default_price) {
            price = default_price;
            console.log('Sell', itemname, 'as default price', default_price);
        }
        if(price) {
            el.innerText = `出售 ${itemname} (更新订单)`;
            await fetch(url, {
                method: 'POST',
                body: new URLSearchParams({
                    marketoken: token,
                    sellorder_batchcount: count,
                    sellorder_batchprice: price,
                    sellorder_update: 'Update',
                }),
            }).then(r => r.text());
            result.push(`#${itemid} ${itemname} x ${count} @ ${price} C`);
            credit += Math.floor(count * price * 0.99);
            el.innerText = `出售 ${itemname} (等待中…)`;
            await new Promise(resolve => setTimeout(resolve, 1500));
        }
    }
    result.push(`\n合计: ${credit} C (1% 手续费已扣除)`);
    el.innerText = `完成! 合计: ${credit} C (1% 手续费已扣除)`;
    alert(result.join('\n'));
    location.reload();
};

document.querySelector('#market_itemlist table tr:nth-child(1) th:nth-child(1)').appendChild(el);