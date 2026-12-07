const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// The CloudFront script has no exports, so run it in a vm context and call its handler.
const file = path.join(__dirname, "..", "cloudfront", "viewer-request.js");
const source = fs.readFileSync(file);
const context = vm.createContext({});
vm.runInContext(source.toString(), context);

function rewrite(uri) {
  const request = { method: "GET", uri, headers: { host: { value: "www.sminn.ee" } } };
  return context.handler({ request });
}

test("appends index.html to a URI that ends in a slash", () => {
  assert.equal(rewrite("/").uri, "/index.html");
  assert.equal(rewrite("/posts/x/").uri, "/posts/x/index.html");
});

test("appends /index.html to a URI whose last segment has no dot", () => {
  assert.equal(rewrite("/posts/x").uri, "/posts/x/index.html");
  assert.equal(rewrite("/v1.2/x").uri, "/v1.2/x/index.html");
});

test("passes a file URI through with the rest of the request", () => {
  for (const uri of ["/css/styles.css", "/feed.xml", "/posts/x/img.png"]) {
    assert.deepEqual(rewrite(uri), {
      method: "GET",
      uri,
      headers: { host: { value: "www.sminn.ee" } },
    });
  }
});

test("fits CloudFront's 10 KB function size limit", () => {
  assert.ok(source.length <= 10 * 1024, `${source.length} bytes`);
});
