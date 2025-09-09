// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: true,
  apiBaseUrl: 'https://smartlearning.nmns.edu.tw/Backend/WebService.asmx/',
  elasticSearchUrl: '//portfolio.nmns.edu.tw/es/',
  facebookLink: 'https://www.facebook.com/%E7%A7%91%E5%8D%9A%E6%95%99%E5%AD%B8%E8%B6%A3-363855283764506/',
  loginLink: '//smartlearning.nmns.edu.tw/test/CasProxy/cas_login.aspx?retUrl=https://localhost:4200/',
  logoutLink: '//smartlearning.nmns.edu.tw/test/CasProxy/cas_login.aspx?retUrl=http://localhost:4200/',
  smartUrl: 'http://203.72.210.191/nmns/smart/',
  icoboUrl: 'https://nmns.omniguider.com/teacher/login',
  authenticationUrl: 'https://account.nmns.edu.tw/cas/account',
  priceUrl: 'https://apply.nmns.edu.tw/sp.asp?xdUrl=./rwd/payList.asp&mp=3&ctNode=808',
  price807Url: 'https://apply.nmns.edu.tw/sp.asp?xdUrl=./rwd/payList.asp&mp=3&ctNode=807'
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.
