// CloudFront viewer-request function (cloudfront-js-2.0) for www.sminn.ee.
// S3 has no directory indexes: /x/ and /x (old links) map to /x/index.html.
// A last segment with a "." is a file and passes through. bin/publish deploys this file.
function handler(event) {
  var request = event.request;
  var uri = request.uri;
  if (uri.endsWith("/")) request.uri = uri + "index.html";
  else if (!uri.split("/").pop().includes(".")) request.uri = uri + "/index.html";
  return request;
}
