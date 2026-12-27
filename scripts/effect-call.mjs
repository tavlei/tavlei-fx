// One typed call for the browser catalog and the offline CLI.
export function callFor(row, element) {
  const ref = "'" + row.id + ':' + element + "'",
    style = "style: '" + row.style + "'";
  if (row.lifecycle !== 'one_shot')
    return 'const handle = fx.loop(' + ref + ', ' + JSON.stringify(row.from) + ', { ' + style + ' })';
  const pos = row.single
    ? 'at: ' + JSON.stringify(row.from)
    : 'from: ' + JSON.stringify(row.from) + ', to: ' + JSON.stringify(row.to);
  return 'fx.play(' + ref + ', { ' + pos + ', ' + style + ' })';
}
