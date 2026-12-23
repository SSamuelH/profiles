/*
{
  "jsonrpc":"2.0",
  "id":"test1",
  "method":"aria2.addUri",
  "params":[
    "token:mysecret123",
    ["https://speed.hetzner.de/100MB.bin"],
    {"dir":"D:/aria2_test","out":"test_100mb.bin"}
  ]
}
* */

const RPC_URL = "http://localhost:29100/jsonrpc"
const RPC_SECRET = "KywRqotNpBCfsdDH"

function getShort5() {
    return crypto.randomUUID().slice(0, 5);
}

function Aria2Download(name, dir, referer, url) {
    const uuid = formatDate(new Date(), 'YYYYMMddhhmm') + getShort5()

    let jsonTemp = {
        "jsonrpc": "2.0",
        "id": uuid,
        "method": "aria2.addUri",
    }

    let params = [
        `token:${RPC_SECRET}`,
        [url.trim()],
        {
            dir: dir,
            out: name,
            referer: referer,
            header:[
                referer?`Referer: ${referer}`:undefined,
                'user-agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36',
            ]
        }
    ]

    RPC(jsonTemp, params)
}

function Aria2DownloadPush(url, dir, name) {
    const uuid = formatDate(new Date(), 'YYYYMMddhhmm') + getShort5()

    let jsonTemp = {
        "jsonrpc": "2.0",
        "id": uuid,
        "method": "aria2.addUri",
    }

    let params = [
        `token:${RPC_SECRET}`,
        [url.trim()],
        {
            dir: dir,
            out: name,
            header:[
                'user-agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36',
            ]
        }
    ]

    RPC(jsonTemp, params)
}

function Aria2DownloadWithReferer(url, dir, name, referer) {
    const uuid = formatDate(new Date(), 'YYYYMMddhhmm') + getShort5()

    let jsonTemp = {
        "jsonrpc": "2.0",
        "id": uuid,
        "method": "aria2.addUri",
    }

    let params = [
        `token:${RPC_SECRET}`,
        [url.trim()],
        {
            dir: dir,
            out: name,
            referer: referer,
            header:[
                referer?`Referer: ${referer}`:undefined,
                'user-agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36',
            ]
        }
    ]

    RPC(jsonTemp, params)
}

function RPC(json, params) {
    json.params = params
    console.log(json)
    console.log(JSON.stringify(json))

    GM_xmlhttpRequest({
        method: "POST",
        url: RPC_URL,
        headers: {
            // "Content‑Type": "application/json;charset=utf-8"
        },
        data: JSON.stringify(json),
        onload: (resp) => {
            console.log("aria2返回：", resp.responseText);
        },
        onerror: (err) => {
            console.error("调用RPC失败", err);
        }
    });
}