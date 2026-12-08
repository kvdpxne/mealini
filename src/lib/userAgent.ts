type TFunc = (key: string) => string
const defaultT: TFunc = (k) => k

export interface ParsedUserAgent {
  browser: string
  os: string
  isMobile: boolean
}

export function parseUserAgent(ua: string | null, t: TFunc = defaultT): ParsedUserAgent {
  if (!ua) return {browser: t('userAgent.unknownBrowser'), os: t('userAgent.unknownOs'), isMobile: false}
  const isMobile = /Mobile|Android|iPhone|iPad/i.test(ua)

  let browserKey = 'userAgent.unknownBrowser'
  if (/Edg\//.test(ua)) browserKey = 'userAgent.browsers.edge'
  else if (/Chrome\//.test(ua) && !/Chromium/.test(ua)) browserKey = 'userAgent.browsers.chrome'
  else if (/Firefox\//.test(ua)) browserKey = 'userAgent.browsers.firefox'
  else if (/Safari\//.test(ua) && !/Chrome/.test(ua)) browserKey = 'userAgent.browsers.safari'
  else if (/OPR\//.test(ua) || /Opera/.test(ua)) browserKey = 'userAgent.browsers.opera'

  let osKey = 'userAgent.unknownOs'
  if (/Windows NT 10/.test(ua)) osKey = 'userAgent.systems.windows10'
  else if (/Windows NT/.test(ua)) osKey = 'userAgent.systems.windows'
  else if (/Mac OS X/.test(ua) && !/iPhone|iPad/.test(ua)) osKey = 'userAgent.systems.macos'
  else if (/Android/.test(ua)) osKey = 'userAgent.systems.android'
  else if (/iPhone|iPad|iPod/.test(ua)) osKey = 'userAgent.systems.ios'
  else if (/Linux/.test(ua)) osKey = 'userAgent.systems.linux'

  return {browser: t(browserKey), os: t(osKey), isMobile}
}