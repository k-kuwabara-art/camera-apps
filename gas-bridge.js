/*
 * gas-bridge.js
 * GitHub Pages 上で google.script.run をそのまま使えるようにする置き換え部品。
 * 各アプリの index.html で、このファイルより前に window.GAS_URL（GASの /exec のURL）を設定する。
 * GAS 側には GitHubBridge.gs の doPost を追加して、新しいバージョンでデプロイしておくこと。
 */
(function () {
  var GAS_URL = window.GAS_URL;

  function callGas(fn, args) {
    return fetch(GAS_URL, {
      method: 'POST',
      // text/plain にすると事前確認(CORSプリフライト)が起きず、GASでも受け取れる
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ fn: fn, args: args }),
      redirect: 'follow'
    })
      .catch(function () {
        throw new Error('サーバーにつながりません。電波を確認してください。続く場合は、GASに doPost を追加して新しいバージョンでデプロイしたか確認してください。');
      })
      .then(function (r) { return r.text(); })
      .then(function (text) {
        var d;
        try { d = JSON.parse(text); }
        catch (e) {
          throw new Error('サーバーの応答が読めません。GASに doPost を追加して、新しいバージョンでデプロイしたか確認してください。');
        }
        if (!d || !d.ok) throw new Error((d && d.error) || 'サーバーでエラーが起きました');
        return d.result;
      });
  }

  function makeRunner(onSuccess, onFailure, userObject) {
    return new Proxy({}, {
      get: function (_, name) {
        if (name === 'withSuccessHandler') return function (h) { return makeRunner(h, onFailure, userObject); };
        if (name === 'withFailureHandler') return function (h) { return makeRunner(onSuccess, h, userObject); };
        if (name === 'withUserObject') return function (o) { return makeRunner(onSuccess, onFailure, o); };
        if (typeof name !== 'string' || name === 'then') return undefined;
        return function () {
          var args = Array.prototype.slice.call(arguments);
          callGas(name, args).then(
            function (result) { if (onSuccess) onSuccess(result, userObject); },
            function (err) {
              if (onFailure) onFailure(err, userObject);
              else console.error('[' + name + ']', err);
            }
          );
        };
      }
    });
  }

  function getLocation(cb) {
    var params = new URLSearchParams(location.search);
    var parameter = {}, parameters = {};
    params.forEach(function (v, k) {
      if (!(k in parameter)) parameter[k] = v;
      (parameters[k] = parameters[k] || []).push(v);
    });
    cb({ hash: location.hash.replace(/^#/, ''), parameter: parameter, parameters: parameters });
  }

  window.google = window.google || {};
  window.google.script = {
    run: makeRunner(null, null, undefined),
    host: {
      origin: location.origin,
      close: function () {}, setHeight: function () {}, setWidth: function () {},
      editor: { focus: function () {} }
    },
    url: { getLocation: getLocation },
    history: { push: function () {}, replace: function () {}, setChangeHandler: function () {} }
  };
})();
