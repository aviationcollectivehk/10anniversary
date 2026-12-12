/* Aviation Collective HK - Some Paper Still Travels / 紙上重逢
   Built-in city selector table and place normalisation helpers. */
(function (global) {
  'use strict';

  function normalizeRegion(val) {
    if (!val) return '';
    var s = String(val).trim();
    var low = s.toLowerCase();
    if (
      low === 'taiwan' ||
      low === 'roc' ||
      low === 'republic of china' ||
      low === 'taiwan (roc)' ||
      low === 'taiwan, province of china' ||
      low === 'taiwan province of china' ||
      low === 'chinese taipei' ||
      low === 'taiwan region' ||
      low.indexOf('taiwan') !== -1
    ) {
      return 'Taiwan region';
    }
    if (
      low === 'hong kong' ||
      low === 'hong kong sar' ||
      low === 'hong kong s.a.r.' ||
      low === 'hkg' ||
      low === 'hong kong, china'
    ) {
      return 'Hong Kong SAR';
    }
    if (
      low === 'macao' ||
      low === 'macau' ||
      low === 'macao sar' ||
      low === 'macau sar' ||
      low === 'macao s.a.r.' ||
      low === 'macau s.a.r.' ||
      low === 'macao, china' ||
      low === 'macau, china'
    ) {
      return 'Macao SAR';
    }
    if (
      low === 'china' ||
      low === "people's republic of china" ||
      low === 'prc' ||
      low === 'china (prc)' ||
      low === 'mainland china' ||
      low === 'chinese mainland'
    ) {
      return 'Chinese Mainland';
    }
    return s;
  }

  function normalizeDestinationText(text) {
    if (!text) return '';
    var parts = String(text).split(',');
    if (parts.length >= 2) {
      var last = parts[parts.length - 1].trim();
      var normLast = normalizeRegion(last);
      parts[parts.length - 1] = ' ' + normLast;
      return parts.join(',').replace(/\s+,/g, ',').trim();
    }
    return normalizeRegion(text);
  }

  var RAW_CITIES = [{"code":"HKG","codes":["HKG"],"city":"Hong Kong","zhCity":"香港","region":"Hong Kong SAR","zhRegion":"香港特別行政區","lat":22.308,"lon":113.9185},{"code":"MFM","codes":["MFM"],"city":"Macao","zhCity":"澳門","region":"Macao SAR","zhRegion":"澳門特別行政區","lat":22.1496,"lon":113.5915},{"code":"SYD","codes":["SYD"],"city":"Sydney","zhCity":"悉尼","region":"Australia","zhRegion":"澳洲","lat":-33.9399,"lon":151.1753},{"code":"MEL","codes":["MEL"],"city":"Melbourne","zhCity":"墨爾本","region":"Australia","zhRegion":"澳洲","lat":-37.669,"lon":144.841},{"code":"BNE","codes":["BNE"],"city":"Brisbane","zhCity":"布里斯本","region":"Australia","zhRegion":"澳洲","lat":-27.3942,"lon":153.1218},{"code":"PER","codes":["PER"],"city":"Perth","zhCity":"珀斯","region":"Australia","zhRegion":"澳洲","lat":-31.9403,"lon":115.9669},{"code":"ADL","codes":["ADL"],"city":"Adelaide","zhCity":"阿德萊德","region":"Australia","zhRegion":"澳洲","lat":-34.945,"lon":138.5306},{"code":"CBR","codes":["CBR"],"city":"Canberra","zhCity":"坎培拉","region":"Australia","zhRegion":"澳洲","lat":-35.3069,"lon":149.195},{"code":"OOL","codes":["OOL"],"city":"Gold Coast","zhCity":"黃金海岸","region":"Australia","zhRegion":"澳洲","lat":-28.1644,"lon":153.5047},{"code":"CNS","codes":["CNS"],"city":"Cairns","zhCity":"開恩茲","region":"Australia","zhRegion":"澳洲","lat":-16.8858,"lon":145.7553},{"code":"AKL","codes":["AKL"],"city":"Auckland","zhCity":"奧克蘭","region":"New Zealand","zhRegion":"紐西蘭","lat":-37.0082,"lon":174.785},{"code":"CHC","codes":["CHC"],"city":"Christchurch","zhCity":"基督城","region":"New Zealand","zhRegion":"紐西蘭","lat":-43.4894,"lon":172.5322},{"code":"NRT","codes":["NRT","HND"],"city":"Tokyo","zhCity":"東京","region":"Japan","zhRegion":"日本","lat":35.772,"lon":140.3929},{"code":"KIX","codes":["KIX","ITM"],"city":"Osaka","zhCity":"大阪","region":"Japan","zhRegion":"日本","lat":34.4347,"lon":135.2441},{"code":"FUK","codes":["FUK"],"city":"Fukuoka","zhCity":"福岡","region":"Japan","zhRegion":"日本","lat":33.5859,"lon":130.4507},{"code":"CTS","codes":["CTS"],"city":"Sapporo","zhCity":"札幌","region":"Japan","zhRegion":"日本","lat":42.7752,"lon":141.6923},{"code":"NGO","codes":["NGO"],"city":"Nagoya","zhCity":"名古屋","region":"Japan","zhRegion":"日本","lat":34.8584,"lon":136.8054},{"code":"OKA","codes":["OKA"],"city":"Okinawa","zhCity":"沖繩","region":"Japan","zhRegion":"日本","lat":26.1958,"lon":127.6459},{"code":"TAK","codes":["TAK"],"city":"Takamatsu","zhCity":"高松","region":"Japan","zhRegion":"日本","lat":34.2142,"lon":134.0156},{"code":"HIJ","codes":["HIJ"],"city":"Hiroshima","zhCity":"廣島","region":"Japan","zhRegion":"日本","lat":34.4361,"lon":132.9194},{"code":"SDJ","codes":["SDJ"],"city":"Sendai","zhCity":"仙台","region":"Japan","zhRegion":"日本","lat":38.1397,"lon":140.9169},{"code":"ICN","codes":["ICN","GMP"],"city":"Seoul","zhCity":"首爾","region":"South Korea","zhRegion":"韓國","lat":37.4602,"lon":126.4407},{"code":"PUS","codes":["PUS"],"city":"Busan","zhCity":"釜山","region":"South Korea","zhRegion":"韓國","lat":35.1796,"lon":128.9382},{"code":"CJU","codes":["CJU"],"city":"Jeju","zhCity":"濟州","region":"South Korea","zhRegion":"韓國","lat":33.5113,"lon":126.493},{"code":"TPE","codes":["TPE","TSA"],"city":"Taipei","zhCity":"台北","region":"Taiwan region","zhRegion":"台灣地區","lat":25.0797,"lon":121.2342},{"code":"KHH","codes":["KHH"],"city":"Kaohsiung","zhCity":"高雄","region":"Taiwan region","zhRegion":"台灣地區","lat":22.5771,"lon":120.35},{"code":"RMQ","codes":["RMQ"],"city":"Taichung","zhCity":"台中","region":"Taiwan region","zhRegion":"台灣地區","lat":24.2647,"lon":120.6206},{"code":"PVG","codes":["PVG","SHA"],"city":"Shanghai","zhCity":"上海","region":"Chinese Mainland","zhRegion":"中國內地","lat":31.1443,"lon":121.8083},{"code":"PEK","codes":["PEK","PKX"],"city":"Beijing","zhCity":"北京","region":"Chinese Mainland","zhRegion":"中國內地","lat":40.0799,"lon":116.6031},{"code":"CAN","codes":["CAN"],"city":"Guangzhou","zhCity":"廣州","region":"Chinese Mainland","zhRegion":"中國內地","lat":23.3924,"lon":113.2988},{"code":"SZX","codes":["SZX"],"city":"Shenzhen","zhCity":"深圳","region":"Chinese Mainland","zhRegion":"中國內地","lat":22.6393,"lon":113.8107},{"code":"CTU","codes":["CTU","TFU"],"city":"Chengdu","zhCity":"成都","region":"Chinese Mainland","zhRegion":"中國內地","lat":30.5785,"lon":103.9471},{"code":"CKG","codes":["CKG"],"city":"Chongqing","zhCity":"重慶","region":"Chinese Mainland","zhRegion":"中國內地","lat":29.7192,"lon":106.6417},{"code":"HGH","codes":["HGH"],"city":"Hangzhou","zhCity":"杭州","region":"Chinese Mainland","zhRegion":"中國內地","lat":30.2295,"lon":120.4344},{"code":"XMN","codes":["XMN"],"city":"Xiamen","zhCity":"廈門","region":"Chinese Mainland","zhRegion":"中國內地","lat":24.544,"lon":118.1277},{"code":"XIY","codes":["XIY"],"city":"Xi’an","zhCity":"西安","region":"Chinese Mainland","zhRegion":"中國內地","lat":34.4471,"lon":108.7516},{"code":"SIN","codes":["SIN"],"city":"Singapore","zhCity":"新加坡","region":"Singapore","zhRegion":"新加坡","lat":1.3644,"lon":103.9915},{"code":"BKK","codes":["BKK","DMK"],"city":"Bangkok","zhCity":"曼谷","region":"Thailand","zhRegion":"泰國","lat":13.69,"lon":100.7501},{"code":"HKT","codes":["HKT"],"city":"Phuket","zhCity":"布吉","region":"Thailand","zhRegion":"泰國","lat":8.1132,"lon":98.3169},{"code":"CNX","codes":["CNX"],"city":"Chiang Mai","zhCity":"清邁","region":"Thailand","zhRegion":"泰國","lat":18.7668,"lon":98.9626},{"code":"KUL","codes":["KUL"],"city":"Kuala Lumpur","zhCity":"吉隆坡","region":"Malaysia","zhRegion":"馬來西亞","lat":2.7456,"lon":101.7072},{"code":"PEN","codes":["PEN"],"city":"Penang","zhCity":"檳城","region":"Malaysia","zhRegion":"馬來西亞","lat":5.2971,"lon":100.2769},{"code":"BKI","codes":["BKI"],"city":"Kota Kinabalu","zhCity":"亞庇","region":"Malaysia","zhRegion":"馬來西亞","lat":5.9372,"lon":116.0512},{"code":"SGN","codes":["SGN"],"city":"Ho Chi Minh City","zhCity":"胡志明市","region":"Vietnam","zhRegion":"越南","lat":10.8188,"lon":106.6519},{"code":"HAN","codes":["HAN"],"city":"Hanoi","zhCity":"河內","region":"Vietnam","zhRegion":"越南","lat":21.2187,"lon":105.8042},{"code":"DAD","codes":["DAD"],"city":"Da Nang","zhCity":"峴港","region":"Vietnam","zhRegion":"越南","lat":16.0439,"lon":108.1994},{"code":"MNL","codes":["MNL"],"city":"Manila","zhCity":"馬尼拉","region":"Philippines","zhRegion":"菲律賓","lat":14.5086,"lon":121.0194},{"code":"CEB","codes":["CEB"],"city":"Cebu","zhCity":"宿霧","region":"Philippines","zhRegion":"菲律賓","lat":10.3075,"lon":123.9794},{"code":"CGK","codes":["CGK"],"city":"Jakarta","zhCity":"雅加達","region":"Indonesia","zhRegion":"印尼","lat":-6.1256,"lon":106.6559},{"code":"DPS","codes":["DPS"],"city":"Bali","zhCity":"峇里島","region":"Indonesia","zhRegion":"印尼","lat":-8.7482,"lon":115.1672},{"code":"SUB","codes":["SUB"],"city":"Surabaya","zhCity":"泗水","region":"Indonesia","zhRegion":"印尼","lat":-7.3798,"lon":112.7869},{"code":"DEL","codes":["DEL"],"city":"Delhi","zhCity":"德里","region":"India","zhRegion":"印度","lat":28.5562,"lon":77.1},{"code":"BOM","codes":["BOM"],"city":"Mumbai","zhCity":"孟買","region":"India","zhRegion":"印度","lat":19.0896,"lon":72.8656},{"code":"BLR","codes":["BLR"],"city":"Bengaluru","zhCity":"班加羅爾","region":"India","zhRegion":"印度","lat":13.1986,"lon":77.7066},{"code":"DXB","codes":["DXB"],"city":"Dubai","zhCity":"杜拜","region":"UAE","zhRegion":"阿聯酋","lat":25.2532,"lon":55.3657},{"code":"AUH","codes":["AUH"],"city":"Abu Dhabi","zhCity":"阿布扎比","region":"UAE","zhRegion":"阿聯酋","lat":24.433,"lon":54.6511},{"code":"DOH","codes":["DOH"],"city":"Doha","zhCity":"多哈","region":"Qatar","zhRegion":"卡塔爾","lat":25.2731,"lon":51.6081},{"code":"RUH","codes":["RUH"],"city":"Riyadh","zhCity":"利雅得","region":"Saudi Arabia","zhRegion":"沙特阿拉伯","lat":24.9576,"lon":46.6988},{"code":"IST","codes":["IST","SAW"],"city":"Istanbul","zhCity":"伊斯坦堡","region":"Turkey","zhRegion":"土耳其","lat":41.2753,"lon":28.7519},{"code":"LHR","codes":["LHR","LGW","STN","LTN","LCY"],"city":"London","zhCity":"倫敦","region":"United Kingdom","zhRegion":"英國","lat":51.47,"lon":-0.4543},{"code":"MAN","codes":["MAN"],"city":"Manchester","zhCity":"曼徹斯特","region":"United Kingdom","zhRegion":"英國","lat":53.3537,"lon":-2.275},{"code":"EDI","codes":["EDI"],"city":"Edinburgh","zhCity":"愛丁堡","region":"United Kingdom","zhRegion":"英國","lat":55.9508,"lon":-3.3615},{"code":"DUB","codes":["DUB"],"city":"Dublin","zhCity":"都柏林","region":"Ireland","zhRegion":"愛爾蘭","lat":53.4264,"lon":-6.2499},{"code":"CDG","codes":["CDG","ORY"],"city":"Paris","zhCity":"巴黎","region":"France","zhRegion":"法國","lat":49.0097,"lon":2.5479},{"code":"AMS","codes":["AMS"],"city":"Amsterdam","zhCity":"阿姆斯特丹","region":"Netherlands","zhRegion":"荷蘭","lat":52.3105,"lon":4.7683},{"code":"FRA","codes":["FRA"],"city":"Frankfurt","zhCity":"法蘭克福","region":"Germany","zhRegion":"德國","lat":50.0379,"lon":8.5622},{"code":"MUC","codes":["MUC"],"city":"Munich","zhCity":"慕尼黑","region":"Germany","zhRegion":"德國","lat":48.3537,"lon":11.775},{"code":"ZRH","codes":["ZRH"],"city":"Zurich","zhCity":"蘇黎世","region":"Switzerland","zhRegion":"瑞士","lat":47.4582,"lon":8.5555},{"code":"MXP","codes":["MXP","LIN","BGY"],"city":"Milan","zhCity":"米蘭","region":"Italy","zhRegion":"意大利","lat":45.6301,"lon":8.7255},{"code":"FCO","codes":["FCO"],"city":"Rome","zhCity":"羅馬","region":"Italy","zhRegion":"意大利","lat":41.8003,"lon":12.2389},{"code":"MAD","codes":["MAD"],"city":"Madrid","zhCity":"馬德里","region":"Spain","zhRegion":"西班牙","lat":40.4983,"lon":-3.5676},{"code":"BCN","codes":["BCN"],"city":"Barcelona","zhCity":"巴塞隆拿","region":"Spain","zhRegion":"西班牙","lat":41.2974,"lon":2.0833},{"code":"HEL","codes":["HEL"],"city":"Helsinki","zhCity":"赫爾辛基","region":"Finland","zhRegion":"芬蘭","lat":60.3172,"lon":24.9633},{"code":"CPH","codes":["CPH"],"city":"Copenhagen","zhCity":"哥本哈根","region":"Denmark","zhRegion":"丹麥","lat":55.618,"lon":12.6508},{"code":"ARN","codes":["ARN"],"city":"Stockholm","zhCity":"斯德哥爾摩","region":"Sweden","zhRegion":"瑞典","lat":59.6519,"lon":17.9186},{"code":"VIE","codes":["VIE"],"city":"Vienna","zhCity":"維也納","region":"Austria","zhRegion":"奧地利","lat":48.1103,"lon":16.5697},{"code":"JFK","codes":["JFK","EWR","LGA"],"city":"New York","zhCity":"紐約","region":"United States","zhRegion":"美國","lat":40.6413,"lon":-73.7781},{"code":"BOS","codes":["BOS"],"city":"Boston","zhCity":"波士頓","region":"United States","zhRegion":"美國","lat":42.3656,"lon":-71.0096},{"code":"LAX","codes":["LAX"],"city":"Los Angeles","zhCity":"洛杉磯","region":"United States","zhRegion":"美國","lat":33.9416,"lon":-118.4085},{"code":"SFO","codes":["SFO"],"city":"San Francisco","zhCity":"三藩市","region":"United States","zhRegion":"美國","lat":37.6213,"lon":-122.379},{"code":"SEA","codes":["SEA"],"city":"Seattle","zhCity":"西雅圖","region":"United States","zhRegion":"美國","lat":47.4502,"lon":-122.3088},{"code":"ORD","codes":["ORD","MDW"],"city":"Chicago","zhCity":"芝加哥","region":"United States","zhRegion":"美國","lat":41.9742,"lon":-87.9073},{"code":"DFW","codes":["DFW","DAL"],"city":"Dallas","zhCity":"達拉斯","region":"United States","zhRegion":"美國","lat":32.8998,"lon":-97.0403},{"code":"IAD","codes":["IAD","DCA"],"city":"Washington","zhCity":"華盛頓","region":"United States","zhRegion":"美國","lat":38.9531,"lon":-77.4565},{"code":"ATL","codes":["ATL"],"city":"Atlanta","zhCity":"阿特蘭大","region":"United States","zhRegion":"美國","lat":33.6407,"lon":-84.4277},{"code":"MIA","codes":["MIA"],"city":"Miami","zhCity":"邁阿密","region":"United States","zhRegion":"美國","lat":25.7959,"lon":-80.287},{"code":"HNL","codes":["HNL"],"city":"Honolulu","zhCity":"檀香山","region":"United States","zhRegion":"美國","lat":21.3187,"lon":-157.9225},{"code":"YVR","codes":["YVR"],"city":"Vancouver","zhCity":"溫哥華","region":"Canada","zhRegion":"加拿大","lat":49.1967,"lon":-123.1815},{"code":"YYZ","codes":["YYZ"],"city":"Toronto","zhCity":"多倫多","region":"Canada","zhRegion":"加拿大","lat":43.6777,"lon":-79.6248},{"code":"YUL","codes":["YUL"],"city":"Montreal","zhCity":"滿地可","region":"Canada","zhRegion":"加拿大","lat":45.4706,"lon":-73.7408},{"code":"JNB","codes":["JNB"],"city":"Johannesburg","zhCity":"約翰內斯堡","region":"South Africa","zhRegion":"南非","lat":-26.1367,"lon":28.2411},{"code":"BWI","codes":["BWI"],"city":"Baltimore","zhCity":"巴爾的摩","region":"United States","zhRegion":"美國","lat":39.1774,"lon":-76.6684},{"code":"PHL","codes":["PHL"],"city":"Philadelphia","zhCity":"費城","region":"United States","zhRegion":"美國","lat":39.8744,"lon":-75.2424},{"code":"CLT","codes":["CLT"],"city":"Charlotte","zhCity":"夏洛特","region":"United States","zhRegion":"美國","lat":35.214,"lon":-80.9431},{"code":"MCO","codes":["MCO"],"city":"Orlando","zhCity":"奧蘭多","region":"United States","zhRegion":"美國","lat":28.4312,"lon":-81.3081},{"code":"FLL","codes":["FLL"],"city":"Fort Lauderdale","zhCity":"勞德代爾堡","region":"United States","zhRegion":"美國","lat":26.0742,"lon":-80.1506},{"code":"TPA","codes":["TPA"],"city":"Tampa","zhCity":"坦帕","region":"United States","zhRegion":"美國","lat":27.9755,"lon":-82.5332},{"code":"IAH","codes":["IAH","HOU"],"city":"Houston","zhCity":"侯斯頓","region":"United States","zhRegion":"美國","lat":29.9902,"lon":-95.3368},{"code":"DEN","codes":["DEN"],"city":"Denver","zhCity":"丹佛","region":"United States","zhRegion":"美國","lat":39.8561,"lon":-104.6737},{"code":"PHX","codes":["PHX"],"city":"Phoenix","zhCity":"鳳凰城","region":"United States","zhRegion":"美國","lat":33.4373,"lon":-112.0078},{"code":"LAS","codes":["LAS"],"city":"Las Vegas","zhCity":"拉斯維加斯","region":"United States","zhRegion":"美國","lat":36.084,"lon":-115.1537},{"code":"SAN","codes":["SAN"],"city":"San Diego","zhCity":"聖地牙哥","region":"United States","zhRegion":"美國","lat":32.7338,"lon":-117.1933},{"code":"PDX","codes":["PDX"],"city":"Portland","zhCity":"波特蘭","region":"United States","zhRegion":"美國","lat":45.5898,"lon":-122.5951},{"code":"MSP","codes":["MSP"],"city":"Minneapolis","zhCity":"明尼阿波利斯","region":"United States","zhRegion":"美國","lat":44.8848,"lon":-93.2223},{"code":"DTW","codes":["DTW"],"city":"Detroit","zhCity":"底特律","region":"United States","zhRegion":"美國","lat":42.2162,"lon":-83.3554},{"code":"SLC","codes":["SLC"],"city":"Salt Lake City","zhCity":"鹽湖城","region":"United States","zhRegion":"美國","lat":40.7899,"lon":-111.9791},{"code":"AUS","codes":["AUS"],"city":"Austin","zhCity":"奧斯汀","region":"United States","zhRegion":"美國","lat":30.1975,"lon":-97.6664},{"code":"BNA","codes":["BNA"],"city":"Nashville","zhCity":"納什維爾","region":"United States","zhRegion":"美國","lat":36.1263,"lon":-86.6774},{"code":"RDU","codes":["RDU"],"city":"Raleigh","zhCity":"羅利","region":"United States","zhRegion":"美國","lat":35.8801,"lon":-78.788},{"code":"MSY","codes":["MSY"],"city":"New Orleans","zhCity":"新奧爾良","region":"United States","zhRegion":"美國","lat":29.9934,"lon":-90.258},{"code":"STL","codes":["STL"],"city":"St. Louis","zhCity":"聖路易斯","region":"United States","zhRegion":"美國","lat":38.7487,"lon":-90.37},{"code":"MCI","codes":["MCI"],"city":"Kansas City","zhCity":"堪薩斯城","region":"United States","zhRegion":"美國","lat":39.2976,"lon":-94.7139},{"code":"SJC","codes":["SJC"],"city":"San Jose","zhCity":"聖荷西","region":"United States","zhRegion":"美國","lat":37.3639,"lon":-121.9289},{"code":"OAK","codes":["OAK"],"city":"Oakland","zhCity":"奧克蘭","region":"United States","zhRegion":"美國","lat":37.7213,"lon":-122.2208},{"code":"SNA","codes":["SNA"],"city":"Santa Ana","zhCity":"聖安娜","region":"United States","zhRegion":"美國","lat":33.6757,"lon":-117.8682},{"code":"SMF","codes":["SMF"],"city":"Sacramento","zhCity":"薩克拉門托","region":"United States","zhRegion":"美國","lat":38.6954,"lon":-121.5908},{"code":"IND","codes":["IND"],"city":"Indianapolis","zhCity":"印第安納波利斯","region":"United States","zhRegion":"美國","lat":39.7173,"lon":-86.2944},{"code":"CMH","codes":["CMH"],"city":"Columbus","zhCity":"哥倫布","region":"United States","zhRegion":"美國","lat":39.998,"lon":-82.8919},{"code":"CVG","codes":["CVG"],"city":"Cincinnati","zhCity":"辛辛那提","region":"United States","zhRegion":"美國","lat":39.0488,"lon":-84.6678},{"code":"PIT","codes":["PIT"],"city":"Pittsburgh","zhCity":"匹茲堡","region":"United States","zhRegion":"美國","lat":40.4915,"lon":-80.2329},{"code":"CLE","codes":["CLE"],"city":"Cleveland","zhCity":"克利夫蘭","region":"United States","zhRegion":"美國","lat":41.4117,"lon":-81.8498},{"code":"SAT","codes":["SAT"],"city":"San Antonio","zhCity":"聖安東尼奧","region":"United States","zhRegion":"美國","lat":29.5337,"lon":-98.4698},{"code":"ANC","codes":["ANC"],"city":"Anchorage","zhCity":"安克雷奇","region":"United States","zhRegion":"美國","lat":61.1744,"lon":-149.9964},{"code":"OGG","codes":["OGG"],"city":"Maui","zhCity":"茂宜島","region":"United States","zhRegion":"美國","lat":20.8986,"lon":-156.4305},{"code":"YYC","codes":["YYC"],"city":"Calgary","zhCity":"卡加利","region":"Canada","zhRegion":"加拿大","lat":51.1215,"lon":-114.0076},{"code":"YEG","codes":["YEG"],"city":"Edmonton","zhCity":"愛民頓","region":"Canada","zhRegion":"加拿大","lat":53.3097,"lon":-113.5797},{"code":"YOW","codes":["YOW"],"city":"Ottawa","zhCity":"渥太華","region":"Canada","zhRegion":"加拿大","lat":45.3225,"lon":-75.6692},{"code":"YHZ","codes":["YHZ"],"city":"Halifax","zhCity":"哈利法斯","region":"Canada","zhRegion":"加拿大","lat":44.8808,"lon":-63.5086},{"code":"YWG","codes":["YWG"],"city":"Winnipeg","zhCity":"溫尼伯","region":"Canada","zhRegion":"加拿大","lat":49.91,"lon":-97.2399},{"code":"MEX","codes":["MEX"],"city":"Mexico City","zhCity":"墨西哥城","region":"Mexico","zhRegion":"墨西哥","lat":19.4363,"lon":-99.0721},{"code":"CUN","codes":["CUN"],"city":"Cancún","zhCity":"坎昆","region":"Mexico","zhRegion":"墨西哥","lat":21.0365,"lon":-86.8771},{"code":"GDL","codes":["GDL"],"city":"Guadalajara","zhCity":"瓜達拉哈拉","region":"Mexico","zhRegion":"墨西哥","lat":20.5218,"lon":-103.3112},{"code":"MTY","codes":["MTY"],"city":"Monterrey","zhCity":"蒙特雷","region":"Mexico","zhRegion":"墨西哥","lat":25.7785,"lon":-100.1069},{"code":"TIJ","codes":["TIJ"],"city":"Tijuana","zhCity":"蒂華納","region":"Mexico","zhRegion":"墨西哥","lat":32.5411,"lon":-116.9702},{"code":"SJD","codes":["SJD"],"city":"San José del Cabo","zhCity":"洛斯卡沃斯","region":"Mexico","zhRegion":"墨西哥","lat":23.1518,"lon":-109.721},{"code":"PVR","codes":["PVR"],"city":"Puerto Vallarta","zhCity":"巴亞爾塔港","region":"Mexico","zhRegion":"墨西哥","lat":20.6801,"lon":-105.2542},{"code":"SJU","codes":["SJU"],"city":"San Juan","zhCity":"聖胡安","region":"Puerto Rico","zhRegion":"波多黎各","lat":18.4394,"lon":-66.0018},{"code":"PUJ","codes":["PUJ"],"city":"Punta Cana","zhCity":"蓬塔卡納","region":"Dominican Republic","zhRegion":"多明尼加","lat":18.5674,"lon":-68.3634},{"code":"NAS","codes":["NAS"],"city":"Nassau","zhCity":"拿騷","region":"Bahamas","zhRegion":"巴哈馬","lat":25.039,"lon":-77.4662},{"code":"MBJ","codes":["MBJ"],"city":"Montego Bay","zhCity":"蒙特哥貝","region":"Jamaica","zhRegion":"牙買加","lat":18.5037,"lon":-77.9134},{"code":"HAV","codes":["HAV"],"city":"Havana","zhCity":"夏灣拿","region":"Cuba","zhRegion":"古巴","lat":22.9892,"lon":-82.4091},{"code":"PTY","codes":["PTY"],"city":"Panama City","zhCity":"巴拿馬城","region":"Panama","zhRegion":"巴拿馬","lat":9.0714,"lon":-79.3835},{"code":"SJO","codes":["SJO"],"city":"San José","zhCity":"聖荷西","region":"Costa Rica","zhRegion":"哥斯達黎加","lat":9.9939,"lon":-84.2088},{"code":"SAL","codes":["SAL"],"city":"San Salvador","zhCity":"聖薩爾瓦多","region":"El Salvador","zhRegion":"薩爾瓦多","lat":13.4409,"lon":-89.0557},{"code":"GRU","codes":["GRU","CGH"],"city":"São Paulo","zhCity":"聖保羅","region":"Brazil","zhRegion":"巴西","lat":-23.4356,"lon":-46.4731},{"code":"GIG","codes":["GIG"],"city":"Rio de Janeiro","zhCity":"里約熱內盧","region":"Brazil","zhRegion":"巴西","lat":-22.8099,"lon":-43.2506},{"code":"BSB","codes":["BSB"],"city":"Brasília","zhCity":"巴西利亞","region":"Brazil","zhRegion":"巴西","lat":-15.8697,"lon":-47.9172},{"code":"CNF","codes":["CNF"],"city":"Belo Horizonte","zhCity":"貝洛奧里藏特","region":"Brazil","zhRegion":"巴西","lat":-19.6244,"lon":-43.9719},{"code":"REC","codes":["REC"],"city":"Recife","zhCity":"累西腓","region":"Brazil","zhRegion":"巴西","lat":-8.1265,"lon":-34.9236},{"code":"SSA","codes":["SSA"],"city":"Salvador","zhCity":"薩爾瓦多","region":"Brazil","zhRegion":"巴西","lat":-12.9086,"lon":-38.3225},{"code":"POA","codes":["POA"],"city":"Porto Alegre","zhCity":"阿雷格里港","region":"Brazil","zhRegion":"巴西","lat":-29.9944,"lon":-51.1714},{"code":"FOR","codes":["FOR"],"city":"Fortaleza","zhCity":"福塔萊薩","region":"Brazil","zhRegion":"巴西","lat":-3.7763,"lon":-38.5326},{"code":"EZE","codes":["EZE","AEP"],"city":"Buenos Aires","zhCity":"布宜諾斯艾利斯","region":"Argentina","zhRegion":"阿根廷","lat":-34.8222,"lon":-58.5358},{"code":"SCL","codes":["SCL"],"city":"Santiago","zhCity":"聖地亞哥","region":"Chile","zhRegion":"智利","lat":-33.393,"lon":-70.7858},{"code":"BOG","codes":["BOG"],"city":"Bogotá","zhCity":"波哥大","region":"Colombia","zhRegion":"哥倫比亞","lat":4.7016,"lon":-74.1469},{"code":"MDE","codes":["MDE"],"city":"Medellín","zhCity":"麥德林","region":"Colombia","zhRegion":"哥倫比亞","lat":6.1645,"lon":-75.4231},{"code":"CTG","codes":["CTG"],"city":"Cartagena","zhCity":"卡塔赫納","region":"Colombia","zhRegion":"哥倫比亞","lat":10.4424,"lon":-75.513},{"code":"LIM","codes":["LIM"],"city":"Lima","zhCity":"利馬","region":"Peru","zhRegion":"秘魯","lat":-12.0219,"lon":-77.1143},{"code":"UIO","codes":["UIO"],"city":"Quito","zhCity":"基多","region":"Ecuador","zhRegion":"厄瓜多爾","lat":-0.1292,"lon":-78.3575},{"code":"GYE","codes":["GYE"],"city":"Guayaquil","zhCity":"瓜亞基爾","region":"Ecuador","zhRegion":"厄瓜多爾","lat":-2.1574,"lon":-79.8836},{"code":"MVD","codes":["MVD"],"city":"Montevideo","zhCity":"蒙得維的亞","region":"Uruguay","zhRegion":"烏拉圭","lat":-34.8384,"lon":-56.0308},{"code":"CCS","codes":["CCS"],"city":"Caracas","zhCity":"加拉加斯","region":"Venezuela","zhRegion":"委內瑞拉","lat":10.6012,"lon":-66.9912},{"code":"ASU","codes":["ASU"],"city":"Asunción","zhCity":"亞松森","region":"Paraguay","zhRegion":"巴拉圭","lat":-25.2399,"lon":-57.5191},{"code":"VVI","codes":["VVI"],"city":"Santa Cruz","zhCity":"聖克魯斯","region":"Bolivia","zhRegion":"玻利維亞","lat":-17.6448,"lon":-63.1354},{"code":"BHX","codes":["BHX"],"city":"Birmingham","zhCity":"伯明翰","region":"United Kingdom","zhRegion":"英國","lat":52.4539,"lon":-1.748},{"code":"BRS","codes":["BRS"],"city":"Bristol","zhCity":"布里斯托","region":"United Kingdom","zhRegion":"英國","lat":51.3827,"lon":-2.7191},{"code":"GLA","codes":["GLA"],"city":"Glasgow","zhCity":"格拉斯哥","region":"United Kingdom","zhRegion":"英國","lat":55.8719,"lon":-4.4331},{"code":"BFS","codes":["BFS"],"city":"Belfast","zhCity":"貝爾法斯特","region":"United Kingdom","zhRegion":"英國","lat":54.6575,"lon":-6.2158},{"code":"NCL","codes":["NCL"],"city":"Newcastle","zhCity":"紐卡素","region":"United Kingdom","zhRegion":"英國","lat":55.0375,"lon":-1.6917},{"code":"NCE","codes":["NCE"],"city":"Nice","zhCity":"尼斯","region":"France","zhRegion":"法國","lat":43.6584,"lon":7.2159},{"code":"LYS","codes":["LYS"],"city":"Lyon","zhCity":"里昂","region":"France","zhRegion":"法國","lat":45.7256,"lon":5.0811},{"code":"MRS","codes":["MRS"],"city":"Marseille","zhCity":"馬賽","region":"France","zhRegion":"法國","lat":43.4393,"lon":5.2214},{"code":"TLS","codes":["TLS"],"city":"Toulouse","zhCity":"圖盧茲","region":"France","zhRegion":"法國","lat":43.6291,"lon":1.3638},{"code":"BOD","codes":["BOD"],"city":"Bordeaux","zhCity":"波爾多","region":"France","zhRegion":"法國","lat":44.8283,"lon":-0.7156},{"code":"BER","codes":["BER"],"city":"Berlin","zhCity":"柏林","region":"Germany","zhRegion":"德國","lat":52.3667,"lon":13.5033},{"code":"DUS","codes":["DUS"],"city":"Düsseldorf","zhCity":"杜塞爾多夫","region":"Germany","zhRegion":"德國","lat":51.2895,"lon":6.7668},{"code":"HAM","codes":["HAM"],"city":"Hamburg","zhCity":"漢堡","region":"Germany","zhRegion":"德國","lat":53.6304,"lon":9.9882},{"code":"STR","codes":["STR"],"city":"Stuttgart","zhCity":"史特加","region":"Germany","zhRegion":"德國","lat":48.6899,"lon":9.222},{"code":"CGN","codes":["CGN"],"city":"Cologne","zhCity":"科隆","region":"Germany","zhRegion":"德國","lat":50.8659,"lon":7.1427},{"code":"GVA","codes":["GVA"],"city":"Geneva","zhCity":"日內瓦","region":"Switzerland","zhRegion":"瑞士","lat":46.2381,"lon":6.1089},{"code":"BSL","codes":["BSL"],"city":"Basel","zhCity":"巴塞爾","region":"Switzerland","zhRegion":"瑞士","lat":47.59,"lon":7.5299},{"code":"VCE","codes":["VCE"],"city":"Venice","zhCity":"威尼斯","region":"Italy","zhRegion":"意大利","lat":45.5053,"lon":12.3519},{"code":"NAP","codes":["NAP"],"city":"Naples","zhCity":"拿坡里","region":"Italy","zhRegion":"意大利","lat":40.886,"lon":14.2908},{"code":"BLQ","codes":["BLQ"],"city":"Bologna","zhCity":"博洛尼亞","region":"Italy","zhRegion":"意大利","lat":44.5354,"lon":11.2887},{"code":"CTA","codes":["CTA"],"city":"Catania","zhCity":"卡塔尼亞","region":"Italy","zhRegion":"意大利","lat":37.4668,"lon":15.0664},{"code":"PMO","codes":["PMO"],"city":"Palermo","zhCity":"巴勒莫","region":"Italy","zhRegion":"意大利","lat":38.1759,"lon":13.091},{"code":"PMI","codes":["PMI"],"city":"Palma de Mallorca","zhCity":"馬略卡島","region":"Spain","zhRegion":"西班牙","lat":39.5517,"lon":2.7388},{"code":"AGP","codes":["AGP"],"city":"Málaga","zhCity":"馬拉加","region":"Spain","zhRegion":"西班牙","lat":36.6749,"lon":-4.4991},{"code":"ALC","codes":["ALC"],"city":"Alicante","zhCity":"阿利坎特","region":"Spain","zhRegion":"西班牙","lat":38.2822,"lon":-0.5582},{"code":"LPA","codes":["LPA"],"city":"Gran Canaria","zhCity":"大加那利島","region":"Spain","zhRegion":"西班牙","lat":27.9319,"lon":-15.3866},{"code":"TFS","codes":["TFS"],"city":"Tenerife","zhCity":"特內里費","region":"Spain","zhRegion":"西班牙","lat":28.0445,"lon":-16.5725},{"code":"VLC","codes":["VLC"],"city":"Valencia","zhCity":"華倫西亞","region":"Spain","zhRegion":"西班牙","lat":39.4893,"lon":-0.4816},{"code":"SVQ","codes":["SVQ"],"city":"Seville","zhCity":"西維爾","region":"Spain","zhRegion":"西班牙","lat":37.418,"lon":-5.8931},{"code":"BIO","codes":["BIO"],"city":"Bilbao","zhCity":"畢爾包","region":"Spain","zhRegion":"西班牙","lat":43.3011,"lon":-2.9106},{"code":"LIS","codes":["LIS"],"city":"Lisbon","zhCity":"里斯本","region":"Portugal","zhRegion":"葡萄牙","lat":38.7813,"lon":-9.1359},{"code":"OPO","codes":["OPO"],"city":"Porto","zhCity":"波圖","region":"Portugal","zhRegion":"葡萄牙","lat":41.2481,"lon":-8.6814},{"code":"FAO","codes":["FAO"],"city":"Faro","zhCity":"法魯","region":"Portugal","zhRegion":"葡萄牙","lat":37.0144,"lon":-7.9659},{"code":"BRU","codes":["BRU","CRL"],"city":"Brussels","zhCity":"布魯塞爾","region":"Belgium","zhRegion":"比利時","lat":50.9014,"lon":4.4844},{"code":"OSL","codes":["OSL"],"city":"Oslo","zhCity":"奧斯陸","region":"Norway","zhRegion":"挪威","lat":60.1939,"lon":11.1004},{"code":"BGO","codes":["BGO"],"city":"Bergen","zhCity":"卑爾根","region":"Norway","zhRegion":"挪威","lat":60.2934,"lon":5.2181},{"code":"GOT","codes":["GOT"],"city":"Gothenburg","zhCity":"哥德堡","region":"Sweden","zhRegion":"瑞典","lat":57.6628,"lon":12.2798},{"code":"KEF","codes":["KEF"],"city":"Reykjavík","zhCity":"雷克雅未克","region":"Iceland","zhRegion":"冰島","lat":63.985,"lon":-22.6056},{"code":"WAW","codes":["WAW"],"city":"Warsaw","zhCity":"華沙","region":"Poland","zhRegion":"波蘭","lat":52.1657,"lon":20.9671},{"code":"KRK","codes":["KRK"],"city":"Kraków","zhCity":"克拉科夫","region":"Poland","zhRegion":"波蘭","lat":50.0777,"lon":19.7848},{"code":"PRG","codes":["PRG"],"city":"Prague","zhCity":"布拉格","region":"Czechia","zhRegion":"捷克","lat":50.1008,"lon":14.26},{"code":"BUD","codes":["BUD"],"city":"Budapest","zhCity":"布達佩斯","region":"Hungary","zhRegion":"匈牙利","lat":47.4369,"lon":19.2556},{"code":"OTP","codes":["OTP"],"city":"Bucharest","zhCity":"布加勒斯特","region":"Romania","zhRegion":"羅馬尼亞","lat":44.5711,"lon":26.085},{"code":"SOF","codes":["SOF"],"city":"Sofia","zhCity":"索菲亞","region":"Bulgaria","zhRegion":"保加利亞","lat":42.6952,"lon":23.4062},{"code":"ATH","codes":["ATH"],"city":"Athens","zhCity":"雅典","region":"Greece","zhRegion":"希臘","lat":37.9364,"lon":23.9445},{"code":"SKG","codes":["SKG"],"city":"Thessaloniki","zhCity":"塞薩洛尼基","region":"Greece","zhRegion":"希臘","lat":40.5197,"lon":22.9709},{"code":"HER","codes":["HER"],"city":"Heraklion","zhCity":"伊拉克利翁","region":"Greece","zhRegion":"希臘","lat":35.3397,"lon":25.1803},{"code":"BEG","codes":["BEG"],"city":"Belgrade","zhCity":"貝爾格萊德","region":"Serbia","zhRegion":"塞爾維亞","lat":44.8184,"lon":20.3091},{"code":"ZAG","codes":["ZAG"],"city":"Zagreb","zhCity":"薩格勒布","region":"Croatia","zhRegion":"克羅地亞","lat":45.7429,"lon":16.0688},{"code":"RIX","codes":["RIX"],"city":"Riga","zhCity":"里加","region":"Latvia","zhRegion":"拉脫維亞","lat":56.9236,"lon":23.9711},{"code":"TLL","codes":["TLL"],"city":"Tallinn","zhCity":"塔林","region":"Estonia","zhRegion":"愛沙尼亞","lat":59.4133,"lon":24.8328},{"code":"VNO","codes":["VNO"],"city":"Vilnius","zhCity":"維爾紐斯","region":"Lithuania","zhRegion":"立陶宛","lat":54.6341,"lon":25.2858},{"code":"MLA","codes":["MLA"],"city":"Malta","zhCity":"馬耳他","region":"Malta","zhRegion":"馬耳他","lat":35.8575,"lon":14.4775},{"code":"LCA","codes":["LCA"],"city":"Larnaca","zhCity":"拉納卡","region":"Cyprus","zhRegion":"塞浦路斯","lat":34.8751,"lon":33.6249},{"code":"AYT","codes":["AYT"],"city":"Antalya","zhCity":"安塔利亞","region":"Turkey","zhRegion":"土耳其","lat":36.8987,"lon":30.8005},{"code":"ESB","codes":["ESB"],"city":"Ankara","zhCity":"安卡拉","region":"Turkey","zhRegion":"土耳其","lat":40.1281,"lon":32.9951},{"code":"ADB","codes":["ADB"],"city":"İzmir","zhCity":"伊茲密爾","region":"Turkey","zhRegion":"土耳其","lat":38.2924,"lon":27.157},{"code":"SVO","codes":["SVO","DME"],"city":"Moscow","zhCity":"莫斯科","region":"Russia","zhRegion":"俄羅斯","lat":55.9726,"lon":37.4146},{"code":"LED","codes":["LED"],"city":"Saint Petersburg","zhCity":"聖彼得堡","region":"Russia","zhRegion":"俄羅斯","lat":59.8003,"lon":30.2625},{"code":"JED","codes":["JED"],"city":"Jeddah","zhCity":"吉達","region":"Saudi Arabia","zhRegion":"沙特阿拉伯","lat":21.6796,"lon":39.1565},{"code":"DMM","codes":["DMM"],"city":"Dammam","zhCity":"達曼","region":"Saudi Arabia","zhRegion":"沙特阿拉伯","lat":26.4712,"lon":49.7979},{"code":"MED","codes":["MED"],"city":"Medina","zhCity":"麥地那","region":"Saudi Arabia","zhRegion":"沙特阿拉伯","lat":24.5534,"lon":39.7051},{"code":"KWI","codes":["KWI"],"city":"Kuwait City","zhCity":"科威特城","region":"Kuwait","zhRegion":"科威特","lat":29.2266,"lon":47.9689},{"code":"BAH","codes":["BAH"],"city":"Bahrain","zhCity":"巴林","region":"Bahrain","zhRegion":"巴林","lat":26.2708,"lon":50.6336},{"code":"MCT","codes":["MCT"],"city":"Muscat","zhCity":"馬斯喀特","region":"Oman","zhRegion":"阿曼","lat":23.5933,"lon":58.2844},{"code":"SHJ","codes":["SHJ"],"city":"Sharjah","zhCity":"沙迦","region":"UAE","zhRegion":"阿聯酋","lat":25.3286,"lon":55.5172},{"code":"AMM","codes":["AMM"],"city":"Amman","zhCity":"安曼","region":"Jordan","zhRegion":"約旦","lat":31.7226,"lon":35.9932},{"code":"BEY","codes":["BEY"],"city":"Beirut","zhCity":"貝魯特","region":"Lebanon","zhRegion":"黎巴嫩","lat":33.8209,"lon":35.4884},{"code":"TLV","codes":["TLV"],"city":"Tel Aviv","zhCity":"特拉維夫","region":"Israel","zhRegion":"以色列","lat":32.0114,"lon":34.8867},{"code":"TAS","codes":["TAS"],"city":"Tashkent","zhCity":"塔什干","region":"Uzbekistan","zhRegion":"烏茲別克","lat":41.2579,"lon":69.2812},{"code":"ALA","codes":["ALA"],"city":"Almaty","zhCity":"阿拉木圖","region":"Kazakhstan","zhRegion":"哈薩克","lat":43.3521,"lon":77.0405},{"code":"NQZ","codes":["NQZ"],"city":"Astana","zhCity":"阿斯塔納","region":"Kazakhstan","zhRegion":"哈薩克","lat":51.0222,"lon":71.4669},{"code":"GYD","codes":["GYD"],"city":"Baku","zhCity":"巴庫","region":"Azerbaijan","zhRegion":"阿塞拜疆","lat":40.4675,"lon":50.0467},{"code":"TBS","codes":["TBS"],"city":"Tbilisi","zhCity":"第比利斯","region":"Georgia","zhRegion":"格魯吉亞","lat":41.6692,"lon":44.9547},{"code":"EVN","codes":["EVN"],"city":"Yerevan","zhCity":"埃里溫","region":"Armenia","zhRegion":"亞美尼亞","lat":40.1473,"lon":44.3959},{"code":"FRU","codes":["FRU"],"city":"Bishkek","zhCity":"比什凱克","region":"Kyrgyzstan","zhRegion":"吉爾吉斯","lat":43.0613,"lon":74.4776},{"code":"CAI","codes":["CAI"],"city":"Cairo","zhCity":"開羅","region":"Egypt","zhRegion":"埃及","lat":30.1219,"lon":31.4056},{"code":"HRG","codes":["HRG"],"city":"Hurghada","zhCity":"洪加達","region":"Egypt","zhRegion":"埃及","lat":27.1783,"lon":33.7994},{"code":"SSH","codes":["SSH"],"city":"Sharm El Sheikh","zhCity":"沙姆沙伊赫","region":"Egypt","zhRegion":"埃及","lat":27.9773,"lon":34.395},{"code":"CPT","codes":["CPT"],"city":"Cape Town","zhCity":"開普敦","region":"South Africa","zhRegion":"南非","lat":-33.9715,"lon":18.6021},{"code":"DUR","codes":["DUR"],"city":"Durban","zhCity":"德班","region":"South Africa","zhRegion":"南非","lat":-29.6144,"lon":31.1197},{"code":"ADD","codes":["ADD"],"city":"Addis Ababa","zhCity":"亞的斯亞貝巴","region":"Ethiopia","zhRegion":"埃塞俄比亞","lat":8.9779,"lon":38.7993},{"code":"NBO","codes":["NBO"],"city":"Nairobi","zhCity":"內羅畢","region":"Kenya","zhRegion":"肯亞","lat":-1.3192,"lon":36.9278},{"code":"MBA","codes":["MBA"],"city":"Mombasa","zhCity":"蒙巴薩","region":"Kenya","zhRegion":"肯亞","lat":-4.0348,"lon":39.5942},{"code":"LOS","codes":["LOS"],"city":"Lagos","zhCity":"拉各斯","region":"Nigeria","zhRegion":"尼日利亞","lat":6.5774,"lon":3.3212},{"code":"ABV","codes":["ABV"],"city":"Abuja","zhCity":"阿布賈","region":"Nigeria","zhRegion":"尼日利亞","lat":9.0068,"lon":7.2632},{"code":"ACC","codes":["ACC"],"city":"Accra","zhCity":"阿克拉","region":"Ghana","zhRegion":"加納","lat":5.6052,"lon":-0.1668},{"code":"CMN","codes":["CMN"],"city":"Casablanca","zhCity":"卡薩布蘭卡","region":"Morocco","zhRegion":"摩洛哥","lat":33.3675,"lon":-7.5899},{"code":"RAK","codes":["RAK"],"city":"Marrakech","zhCity":"馬拉喀什","region":"Morocco","zhRegion":"摩洛哥","lat":31.6069,"lon":-8.0363},{"code":"TUN","codes":["TUN"],"city":"Tunis","zhCity":"突尼斯","region":"Tunisia","zhRegion":"突尼斯","lat":36.851,"lon":10.2272},{"code":"ALG","codes":["ALG"],"city":"Algiers","zhCity":"阿爾及爾","region":"Algeria","zhRegion":"阿爾及利亞","lat":36.691,"lon":3.2154},{"code":"DSS","codes":["DSS"],"city":"Dakar","zhCity":"達喀爾","region":"Senegal","zhRegion":"塞內加爾","lat":14.67,"lon":-17.0733},{"code":"DAR","codes":["DAR"],"city":"Dar es Salaam","zhCity":"達累斯薩拉姆","region":"Tanzania","zhRegion":"坦桑尼亞","lat":-6.8781,"lon":39.2026},{"code":"ZNZ","codes":["ZNZ"],"city":"Zanzibar","zhCity":"桑給巴爾","region":"Tanzania","zhRegion":"坦桑尼亞","lat":-6.222,"lon":39.2249},{"code":"EBB","codes":["EBB"],"city":"Entebbe","zhCity":"恩德培","region":"Uganda","zhRegion":"烏干達","lat":0.0424,"lon":32.4435},{"code":"KGL","codes":["KGL"],"city":"Kigali","zhCity":"基加利","region":"Rwanda","zhRegion":"盧旺達","lat":-1.9686,"lon":30.1395},{"code":"MRU","codes":["MRU"],"city":"Mauritius","zhCity":"毛里裘斯","region":"Mauritius","zhRegion":"毛里求斯","lat":-20.4302,"lon":57.6836},{"code":"SEZ","codes":["SEZ"],"city":"Mahé","zhCity":"塞舌爾","region":"Seychelles","zhRegion":"塞舌爾","lat":-4.6743,"lon":55.5218},{"code":"WDH","codes":["WDH"],"city":"Windhoek","zhCity":"溫得和克","region":"Namibia","zhRegion":"納米比亞","lat":-22.4799,"lon":17.4709},{"code":"MAA","codes":["MAA"],"city":"Chennai","zhCity":"欽奈","region":"India","zhRegion":"印度","lat":12.9941,"lon":80.1709},{"code":"HYD","codes":["HYD"],"city":"Hyderabad","zhCity":"海得拉巴","region":"India","zhRegion":"印度","lat":17.2403,"lon":78.4294},{"code":"CCU","codes":["CCU"],"city":"Kolkata","zhCity":"加爾各答","region":"India","zhRegion":"印度","lat":22.6547,"lon":88.4467},{"code":"COK","codes":["COK"],"city":"Kochi","zhCity":"科欽","region":"India","zhRegion":"印度","lat":10.152,"lon":76.4019},{"code":"AMD","codes":["AMD"],"city":"Ahmedabad","zhCity":"艾哈邁達巴德","region":"India","zhRegion":"印度","lat":23.0772,"lon":72.6347},{"code":"GOI","codes":["GOI"],"city":"Goa","zhCity":"果阿","region":"India","zhRegion":"印度","lat":15.3808,"lon":73.8314},{"code":"PNQ","codes":["PNQ"],"city":"Pune","zhCity":"浦那","region":"India","zhRegion":"印度","lat":18.5821,"lon":73.9197},{"code":"JAI","codes":["JAI"],"city":"Jaipur","zhCity":"齋浦爾","region":"India","zhRegion":"印度","lat":26.8242,"lon":75.8122},{"code":"LKO","codes":["LKO"],"city":"Lucknow","zhCity":"勒克瑙","region":"India","zhRegion":"印度","lat":26.7606,"lon":80.8893},{"code":"TRV","codes":["TRV"],"city":"Thiruvananthapuram","zhCity":"特里凡得琅","region":"India","zhRegion":"印度","lat":8.4821,"lon":76.9201},{"code":"CMB","codes":["CMB"],"city":"Colombo","zhCity":"科倫坡","region":"Sri Lanka","zhRegion":"斯里蘭卡","lat":7.1808,"lon":79.8841},{"code":"MLE","codes":["MLE"],"city":"Malé","zhCity":"馬累","region":"Maldives","zhRegion":"馬爾代夫","lat":4.1918,"lon":73.5291},{"code":"KTM","codes":["KTM"],"city":"Kathmandu","zhCity":"加德滿都","region":"Nepal","zhRegion":"尼泊爾","lat":27.6966,"lon":85.3591},{"code":"DAC","codes":["DAC"],"city":"Dhaka","zhCity":"達卡","region":"Bangladesh","zhRegion":"孟加拉","lat":23.8433,"lon":90.3978},{"code":"KHI","codes":["KHI"],"city":"Karachi","zhCity":"卡拉奇","region":"Pakistan","zhRegion":"巴基斯坦","lat":24.9065,"lon":67.1608},{"code":"LHE","codes":["LHE"],"city":"Lahore","zhCity":"拉合爾","region":"Pakistan","zhRegion":"巴基斯坦","lat":31.5216,"lon":74.4036},{"code":"ISB","codes":["ISB"],"city":"Islamabad","zhCity":"伊斯蘭堡","region":"Pakistan","zhRegion":"巴基斯坦","lat":33.5607,"lon":72.8516},{"code":"NKG","codes":["NKG"],"city":"Nanjing","zhCity":"南京","region":"Chinese Mainland","zhRegion":"中國內地","lat":31.742,"lon":118.862},{"code":"WUH","codes":["WUH"],"city":"Wuhan","zhCity":"武漢","region":"Chinese Mainland","zhRegion":"中國內地","lat":30.7838,"lon":114.2081},{"code":"CSX","codes":["CSX"],"city":"Changsha","zhCity":"長沙","region":"Chinese Mainland","zhRegion":"中國內地","lat":28.1892,"lon":113.22},{"code":"KMG","codes":["KMG"],"city":"Kunming","zhCity":"昆明","region":"Chinese Mainland","zhRegion":"中國內地","lat":25.1019,"lon":102.9292},{"code":"TAO","codes":["TAO"],"city":"Qingdao","zhCity":"青島","region":"Chinese Mainland","zhRegion":"中國內地","lat":36.3661,"lon":120.0975},{"code":"DLC","codes":["DLC"],"city":"Dalian","zhCity":"大連","region":"Chinese Mainland","zhRegion":"中國內地","lat":38.9657,"lon":121.5386},{"code":"SHE","codes":["SHE"],"city":"Shenyang","zhCity":"瀋陽","region":"Chinese Mainland","zhRegion":"中國內地","lat":41.6398,"lon":123.4834},{"code":"CGO","codes":["CGO"],"city":"Zhengzhou","zhCity":"鄭州","region":"Chinese Mainland","zhRegion":"中國內地","lat":34.5197,"lon":113.8409},{"code":"KWE","codes":["KWE"],"city":"Guiyang","zhCity":"貴陽","region":"Chinese Mainland","zhRegion":"中國內地","lat":26.5385,"lon":106.8007},{"code":"NNG","codes":["NNG"],"city":"Nanning","zhCity":"南寧","region":"Chinese Mainland","zhRegion":"中國內地","lat":22.6083,"lon":108.1724},{"code":"FOC","codes":["FOC"],"city":"Fuzhou","zhCity":"福州","region":"Chinese Mainland","zhRegion":"中國內地","lat":25.9351,"lon":119.6633},{"code":"HAK","codes":["HAK"],"city":"Haikou","zhCity":"海口","region":"Chinese Mainland","zhRegion":"中國內地","lat":19.9349,"lon":110.459},{"code":"SYX","codes":["SYX"],"city":"Sanya","zhCity":"三亞","region":"Chinese Mainland","zhRegion":"中國內地","lat":18.3029,"lon":109.4123},{"code":"URC","codes":["URC"],"city":"Ürümqi","zhCity":"烏魯木齊","region":"Chinese Mainland","zhRegion":"中國內地","lat":43.9071,"lon":87.4742},{"code":"HRB","codes":["HRB"],"city":"Harbin","zhCity":"哈爾濱","region":"Chinese Mainland","zhRegion":"中國內地","lat":45.6234,"lon":126.2503},{"code":"TSN","codes":["TSN"],"city":"Tianjin","zhCity":"天津","region":"Chinese Mainland","zhRegion":"中國內地","lat":39.1244,"lon":117.3462},{"code":"KOJ","codes":["KOJ"],"city":"Kagoshima","zhCity":"鹿兒島","region":"Japan","zhRegion":"日本","lat":31.8034,"lon":130.7194},{"code":"OKJ","codes":["OKJ"],"city":"Okayama","zhCity":"岡山","region":"Japan","zhRegion":"日本","lat":34.7569,"lon":133.8553},{"code":"KMQ","codes":["KMQ"],"city":"Komatsu","zhCity":"小松","region":"Japan","zhRegion":"日本","lat":36.3946,"lon":136.4065},{"code":"RGN","codes":["RGN"],"city":"Yangon","zhCity":"仰光","region":"Myanmar","zhRegion":"緬甸","lat":16.9073,"lon":96.1332},{"code":"PNH","codes":["PNH"],"city":"Phnom Penh","zhCity":"金邊","region":"Cambodia","zhRegion":"柬埔寨","lat":11.5466,"lon":104.8441},{"code":"VTE","codes":["VTE"],"city":"Vientiane","zhCity":"永珍","region":"Laos","zhRegion":"老撾","lat":17.9883,"lon":102.5633},{"code":"BWN","codes":["BWN"],"city":"Bandar Seri Begawan","zhCity":"斯里巴加灣市","region":"Brunei","zhRegion":"汶萊","lat":4.9442,"lon":114.9284},{"code":"UPG","codes":["UPG"],"city":"Makassar","zhCity":"望加錫","region":"Indonesia","zhRegion":"印尼","lat":-5.0616,"lon":119.554},{"code":"KNO","codes":["KNO"],"city":"Medan","zhCity":"棉蘭","region":"Indonesia","zhRegion":"印尼","lat":3.6422,"lon":98.8853},{"code":"CRK","codes":["CRK"],"city":"Clark","zhCity":"克拉克","region":"Philippines","zhRegion":"菲律賓","lat":15.186,"lon":120.5603},{"code":"DVO","codes":["DVO"],"city":"Davao","zhCity":"達沃","region":"Philippines","zhRegion":"菲律賓","lat":7.1255,"lon":125.6458},{"code":"USM","codes":["USM"],"city":"Koh Samui","zhCity":"蘇梅島","region":"Thailand","zhRegion":"泰國","lat":9.5478,"lon":100.0623},{"code":"KBV","codes":["KBV"],"city":"Krabi","zhCity":"甲米","region":"Thailand","zhRegion":"泰國","lat":8.0991,"lon":98.9862},{"code":"LGK","codes":["LGK"],"city":"Langkawi","zhCity":"蘭卡威","region":"Malaysia","zhRegion":"馬來西亞","lat":6.3297,"lon":99.7287},{"code":"KCH","codes":["KCH"],"city":"Kuching","zhCity":"古晉","region":"Malaysia","zhRegion":"馬來西亞","lat":1.4847,"lon":110.3469},{"code":"JHB","codes":["JHB"],"city":"Johor Bahru","zhCity":"新山","region":"Malaysia","zhRegion":"馬來西亞","lat":1.6413,"lon":103.6696},{"code":"WLG","codes":["WLG"],"city":"Wellington","zhCity":"威靈頓","region":"New Zealand","zhRegion":"紐西蘭","lat":-41.3272,"lon":174.8053},{"code":"ZQN","codes":["ZQN"],"city":"Queenstown","zhCity":"皇后鎮","region":"New Zealand","zhRegion":"紐西蘭","lat":-45.0211,"lon":168.7392},{"code":"HBA","codes":["HBA"],"city":"Hobart","zhCity":"荷伯特","region":"Australia","zhRegion":"澳洲","lat":-42.8361,"lon":147.5103},{"code":"DRW","codes":["DRW"],"city":"Darwin","zhCity":"達爾文","region":"Australia","zhRegion":"澳洲","lat":-12.4147,"lon":130.8767},{"code":"NAN","codes":["NAN"],"city":"Nadi","zhCity":"楠迪","region":"Fiji","zhRegion":"斐濟","lat":-17.7554,"lon":177.4434},{"code":"PPT","codes":["PPT"],"city":"Papeete","zhCity":"帕皮提","region":"French Polynesia","zhRegion":"法屬波利尼西亞","lat":-17.5537,"lon":-149.6069},{"code":"GUM","codes":["GUM"],"city":"Guam","zhCity":"關島","region":"Guam","zhRegion":"關島","lat":13.4834,"lon":144.796},{"code":"SPN","codes":["SPN"],"city":"Saipan","zhCity":"塞班島","region":"Northern Mariana Islands","zhRegion":"北馬里亞納群島","lat":15.119,"lon":145.7294},{"code":"POM","codes":["POM"],"city":"Port Moresby","zhCity":"莫爾茲比港","region":"Papua New Guinea","zhRegion":"巴布亞新畿內亞","lat":-9.4434,"lon":147.22},{"code":"NOU","codes":["NOU"],"city":"Nouméa","zhCity":"努美阿","region":"New Caledonia","zhRegion":"新喀里多尼亞","lat":-22.0146,"lon":166.213},{"code":"APW","codes":["APW"],"city":"Apia","zhCity":"阿皮亞","region":"Samoa","zhRegion":"薩摩亞","lat":-13.8299,"lon":-172.0083},{"code":"SXM","codes":["SXM"],"city":"Sint Maarten","zhCity":"聖馬丁","region":"Sint Maarten","zhRegion":"聖馬丁","lat":18.041,"lon":-63.1089},{"code":"USN","codes":["USN"],"city":"Ulsan","zhCity":"蔚山","region":"South Korea","zhRegion":"韓國","lat":35.5935,"lon":129.3518},{"code":"KPO","codes":["KPO"],"city":"Pohang","zhCity":"浦項","region":"South Korea","zhRegion":"韓國","lat":35.9879,"lon":129.4205},{"code":"TAE","codes":["TAE"],"city":"Daegu","zhCity":"大邱","region":"South Korea","zhRegion":"韓國","lat":35.8941,"lon":128.6589}];

  var CITIES = RAW_CITIES.map(function (item) {
    return {
      code: item.code,
      codes: item.codes,
      city: item.city,
      zhCity: item.zhCity,
      region: normalizeRegion(item.region),
      zhRegion: item.zhRegion,
      lat: item.lat,
      lon: item.lon
    };
  });

  function foldSearchText(str) {
    var s = String(str || '').trim();
    if (typeof s.normalize === 'function') {
      try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
    }
    return s.toLowerCase();
  }

  var CITY_BY_CODE = {};
  var CITY_BY_NAME = {};
  CITIES.forEach(function (c) {
    c.codes.forEach(function (iata) {
      CITY_BY_CODE[iata.toUpperCase()] = c;
    });
    c._cityFold = foldSearchText(c.city);
    CITY_BY_NAME[c.city.toLowerCase()] = c;
    CITY_BY_NAME[c._cityFold] = c;
    if (c.zhCity) {
      CITY_BY_NAME[c.zhCity.toLowerCase()] = c;
    }
  });

  function findCity(query) {
    if (!query) return null;
    var q = String(query).trim();
    var upper = q.toUpperCase();
    if (CITY_BY_CODE[upper]) return CITY_BY_CODE[upper];
    var parenMatch = upper.match(/\(([A-Z]{3})\)/);
    if (parenMatch && CITY_BY_CODE[parenMatch[1]]) return CITY_BY_CODE[parenMatch[1]];
    var firstPart = foldSearchText(q.split(',')[0]);
    if (CITY_BY_NAME[firstPart]) return CITY_BY_NAME[firstPart];
    var qFold = foldSearchText(q);
    if (CITY_BY_NAME[qFold]) return CITY_BY_NAME[qFold];
    return null;
  }

  function formatCityLabel(cityObj, lang) {
    if (!cityObj) return '';
    var codesStr = cityObj.codes.join('/');
    if (lang === 'zh-Hant') {
      return (cityObj.zhCity || cityObj.city) + ' (' + codesStr + ')';
    }
    return cityObj.city + ' (' + codesStr + ')';
  }

  function formatCityShort(cityObj, lang) {
    if (!cityObj) return '';
    return lang === 'zh-Hant' ? cityObj.zhCity : cityObj.city;
  }


  var CONTINENT_ZH = {
    'Asia': '亞洲 亚洲',
    'Europe': '歐洲 欧洲',
    'North America': '北美洲 北美',
    'South America': '南美洲 南美',
    'Oceania': '大洋洲 澳紐',
    'Africa': '非洲'
  };

  var REGION_SYNONYMS = {
    'United Kingdom': 'uk britain england scotland wales 英國 英国',
    'United States': 'usa us america 美國 美国',
    'South Korea': 'korea rok 韓國 南韓 韩国',
    'Japan': 'nippon 日本',
    'Taiwan region': 'taiwan tw 台灣 臺灣 台湾',
    'Hong Kong SAR': 'hk hongkong 香港',
    'Macao SAR': 'macau mo 澳門 澳门',
    'Chinese Mainland': 'china mainland prc 中國 中國內地 大陸 中国',
    'UAE': 'united arab emirates dubai abu dhabi 阿聯酋 杜拜',
    'Australia': 'aus oz 澳洲 澳大利亞',
    'New Zealand': 'nz 紐西蘭 新西蘭',
    'Thailand': 'thai 泰國',
    'Vietnam': 'viet nam 越南',
    'Singapore': 'sg 新加坡',
    'Malaysia': 'my 馬來西亞',
    'France': 'fr 法國',
    'Germany': 'de 德國',
    'Italy': 'it 意大利 義大利',
    'Spain': 'es 西班牙',
    'Switzerland': 'ch 瑞士',
    'Netherlands': 'holland nl 荷蘭',
    'Canada': 'ca 加拿大'
  };

  function getContinentForCoords(lat, lon) {
    if (lat >= 7 && lat <= 84 && lon >= -168 && lon <= -52) return 'North America';
    if (lat >= -56 && lat <= 12 && lon >= -81 && lon <= -34) return 'South America';
    if (lat >= 36 && lat <= 71 && lon >= -11 && lon <= 40) return 'Europe';
    if (lat >= -35 && lat <= 37 && lon >= -18 && lon <= 52) return 'Africa';
    if (lat >= -10 && lat <= 77 && ((lon >= 40 && lon <= 180) || (lon >= -180 && lon <= -168))) return 'Asia';
    if (lat >= -50 && lat <= 0 && ((lon >= 110 && lon <= 180) || (lon >= -180 && lon <= -150))) return 'Oceania';
    return 'Asia';
  }

  CITIES.forEach(function (c) {
    var cont = getContinentForCoords(c.lat, c.lon);
    c._continent = cont;
    c._searchBlob = foldSearchText([
      c.region,
      c.zhRegion,
      cont,
      CONTINENT_ZH[cont] || '',
      REGION_SYNONYMS[c.region] || ''
    ].join(' '));
  });

  function formatDropdownOption(cityObj) {
    if (!cityObj) return '';
    var parts = [cityObj.city];
    if (cityObj.zhCity) parts.push(cityObj.zhCity);
    if (cityObj.codes && cityObj.codes.length) parts.push(cityObj.codes.join(' / '));
    return parts.join(' ');
  }

  var POPULAR_CODES = ['HKG', 'NRT', 'KIX', 'TPE', 'ICN', 'BKK', 'SIN', 'LHR', 'SYD', 'MEL', 'YVR', 'JFK', 'LAX', 'CDG', 'DXB', 'PVG'];

  function getPopularCities(limit) {
    var max = limit || 16;
    var list = [];
    for (var i = 0; i < POPULAR_CODES.length && list.length < max; i++) {
      var c = CITY_BY_CODE[POPULAR_CODES[i]];
      if (c) list.push(c);
    }
    return list;
  }

  function searchCities(query, limit) {
    var max = limit || 10;
    var q = foldSearchText(query);
    if (!q) return getPopularCities(limit || 16);

    var ranked = [];
    for (var i = 0; i < CITIES.length; i++) {
      var c = CITIES[i];
      var cityLow = c._cityFold || foldSearchText(c.city);
      var zhLow = (c.zhCity || '').toLowerCase();
      var score = 0;
      if (cityLow === q) {
        score = 100;
      } else if (cityLow.indexOf(q) === 0) {
        score = 90;
      } else if (cityLow.indexOf(q) !== -1) {
        score = 75;
      } else if (c.codes.some(function (code) { return code.toLowerCase() === q; })) {
        score = 70;
      } else if (c.codes.some(function (code) { return code.toLowerCase().indexOf(q) === 0; })) {
        score = 65;
      } else if (zhLow && zhLow.indexOf(q) !== -1) {
        score = 60;
      } else if (c._searchBlob.indexOf(q) !== -1) {
        score = 40;
      }
      if (score > 0) {
        ranked.push({ city: c, score: score, idx: i });
      }
    }
    ranked.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.idx - b.idx;
    });
    return ranked.slice(0, max).map(function (r) { return r.city; });
  }

  global.ACHK_CITIES = {
    getPopularCities: getPopularCities,
    foldSearchText: foldSearchText,
    searchCities: searchCities,
    formatDropdownOption: formatDropdownOption,
    list: CITIES,
    byCode: CITY_BY_CODE,
    findCity: findCity,
    normalizeRegion: normalizeRegion,
    normalizeDestinationText: normalizeDestinationText,
    formatCityLabel: formatCityLabel,
    formatCityShort: formatCityShort
  };
})(window);
