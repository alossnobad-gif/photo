#!/usr/bin/env bash
# Install the reviewed standalone demo next to the existing site, without a restart.
# Run from an extracted release, or pass the already built HTML file as argument.
set -euo pipefail
umask 077
expected=bb4bf03b9ef5d3241dc9a4a3ceb307bdc39fd5482801e54629d37397a7daea59
dist=/opt/photo/dist
name=kingfisher.html
target=$dist/$name
base=http://127.0.0.1:3000
host=123.57.60.66
cert=/etc/nature-photo-security/server.crt
url=https://$host/$name

fail() { echo "$*" >&2; exit 1; }
matches() {
  [[ -f $1 && ! -L $1 ]] && [[ $(sha256sum < "$1" | cut -d' ' -f1) == "$expected" ]]
}
check_site() {
  systemctl is-active --quiet nature-photo || fail 'nature-photo 服务未运行。'
  curl --noproxy '*' -fsS --max-time 10 "$base/api/status" -o /dev/null
  # Use the actual local certificate and check the same protected path as the browser.
  local code
  code=$(curl --noproxy '*' -sS --max-time 10 --cacert "$cert" \
    --connect-to "$host:443:127.0.0.1:443" -o /dev/null -w '%{http_code}' "$url")
  [[ $code == 401 ]] || fail "试用页未登录应返回 401，实际为 $code。请检查 Nginx 鉴权。"
}

[[ -f $dist/index.html && ! -L $dist && -w $dist ]] || fail '请在 ECS 的管理员终端检查 /opt/photo/dist 和已部署首页。'
if [[ ${1:-} == --remove ]]; then
  matches "$target" || fail '没有匹配此版本的试用页，未移除任何文件。'
  unlink "$target"
  echo '已移除此版本的试用页，原首页未变。'
  exit 0
fi

work=$(mktemp -d)
stage=
published=0
cleanup() {
  if [[ $published == 1 && "$stage" -ef "$target" ]]; then
    unlink "$target"
    echo '未通过发布检查，已撤回本次新增的试用页。' >&2
  fi
  if [[ -n $stage ]]; then unlink "$stage"; fi
  rm -rf -- "$work"
}
trap cleanup EXIT
trap 'exit 1' HUP INT TERM
check_site
if [[ -e $target || -L $target ]]; then
  matches "$target" || fail '同名文件已存在且内容不同，未覆盖。'
else
  if [[ $# == 0 ]]; then
    echo '正在临时目录构建试用页，不改动线上依赖。'
    root=$(cd "$(dirname "$0")/.." && pwd)
    mkdir "$work/scripts"
    cp -R "$root"/{package.json,package-lock.json,src,public} "$work/"
    cp "$root/scripts/habitat-demo.mjs" "$work/scripts/"
    (
      cd "$work"
      export NODE_COMPILE_CACHE="$work/node-cache"
      npm ci --include=dev --ignore-scripts --no-audit --no-fund --cache "$work/cache"
      node scripts/habitat-demo.mjs "$name"
    )
    page=$work/$name
  else
    page=$1
  fi
  matches "$page" || fail '试用文件与已测试版本的 SHA-256 不符，未安装。'
  stage=$(mktemp "$dist/.kingfisher.XXXXXXXX")
  install -m 0644 "$page" "$stage"
  matches "$stage" || fail '写入校验失败。'
  # A hard link on the same filesystem publishes atomically and never clobbers.
  ln -T "$stage" "$target"
  published=1
fi
check_site
curl --noproxy '*' -fsS --max-time 20 "$base/$name" -o "$work/served.html"
matches "$work/served.html" || fail '回环读取的页面与已测试版本不一致。'
published=0
echo "试用页文件、服务和本机鉴权已核对。请登录访问 $url"
