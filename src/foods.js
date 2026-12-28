// What stands in the fridge for a food you wrote down (2.0.0): its name in any of the app's 15 languages → a picture (`room/fd_<kind>.webp`).
// Only the picture depends on this, never a number. A name nobody knows gets a lunch box, always the same one for the same name.
// A word with "_" in front has to start a word (short ones would sit inside other words), the first kind that fits wins.
const W = [
  ["pizza", "pizza pica pizze піца 披萨 比萨 ピザ 피자"],
  ["burger", "burger hambur hotdog hot_dog kebab doner gyros döner бургер кебаб 汉堡 ハンバーガー バーガー 버거 케밥"],
  ["shake", "protein proteín whey shake shejk koktejl gainer smoothie smuti batido протеїн шейк смузі 蛋白 奶昔 プロテイン シェイク スムージー 단백질 프로틴 쉐이크 스무디"],
  ["juice", "juice dzus džus stava šťáva sok_ _sok suco succo zumo _jus_ _jus saft limonad lemonad _cola coca _kola_ kofol _fanta sprite energ sirup syrup limo сік лимонад кола 果汁 可乐 汽水 ジュース コーラ 주스 콜라"],
  ["mug", "coffee kava káva kawa kave kávé kaffee _cafe cappu latte espres _tea _caj čaj herbat teja kakao cocoa cacao _tee _te_ _thé _the_ _cha_ chá кава чай какао 咖啡 茶 コーヒー お茶 紅茶 커피 _차 kopi _teh"],
  ["choc", "chocol cokol čokol czekol csoki csokol schoko ciocc cioccol coklat шоколад 巧克力 チョコ 초콜릿 초코 snickers _mars _twix milka kitkat candy cukr sladk słodycz candies bonbon caramel gummi"],
  ["cake", "cake torta torte _tort kolac koláč kuchen gateau gâteau dort zakusk buchta muffin cupcake donut sisk šišk koblih ciasto sutem süte süti _kue bolo_ _bolo dolce dessert dezert deser postre keks cookie susienk sušenk ciastk galleta biscot biscuit _pie_ zmrz lody _eis eiscreme helado gelato glace ice_cream _es_krim fagyi sorvete croissant waffle wafle palacin pancake naleśnik nalesnik langos тістечк торт печив пиріг морозив 蛋糕 饼干 冰淇淋 甜 ケーキ クッキー アイス 케이크 쿠키 아이스 빵과자"],
  ["soup", "soup poliev polév _zupa rosol levev _leves suppe sopa soupe zuppa minestr eintopf gulas guláš gulasch gulyas goulash stew chili soto_ _soto ramen pho_ borsc barszcz суп борщ гуляш рагу 汤 スープ みそ汁 味噌汁 ラーメン 국 찌개 라면 스프 _sup_"],
  ["pasta", "pasta cestovin těstovin testovin makaron nudel noodle spaget spaghet lasag tortell gnocc halusk halušk pirohy pierog teszta tészta penne _mie_ mi_goreng bakmi fideos макарон спагет паста вареник 面 麺 パスタ うどん そば 파스타 국수 스파게티 우동"],
  ["salad", "salad salat šalát salát sałat salata salade ensalada insalata _selada zelenin zelen_ warzyw zoldseg zöldség gemuse gemüse vegetab verdur legum légum sayur brokol broccol brocol mrkv karot carrot marchew uhork okurk cucumber _ogork ogórek gurke tomat paradaj rajca rajč pomidor paprik pepper spenat spinach avokad avocad guacam салат овоч огір помідор морк 沙拉 蔬菜 サラダ 野菜 샐러드 야채 채소"],
  ["fish", "fish _ryb _hal_ _fisch pescado _pez _peix poisson pesce peixe _ikan losos łosos lazac salmon lachs saumon salmone tuna tuniak tunak tuńczyk tunczyk thun atun atún thon_ tonno atum sushi shrimp krevet риба лосос тунец суші 鱼 三文鱼 寿司 魚 サーモン 寿司 ツナ 생선 연어 참치 초밥 udang"],
  ["chicken", "chicken kurca kurac kuře kure_ kureci kuřec kurcz csirke hahnch hähnch huhn hühn pollo poulet frango _ayam _kura turkey morcac morčac krut_ krůt indyk pulyka pute_ truthahn pavo_ dinde tacchino peru_ steak _maso _mäso mieso mięso _hus_ fleisch meat carne viande daging beef hovadz hověz wolow wołow marha _rind bravcov vepř wieprz sertes sertés schwein pork cerdo porc maial porco sunka šunka szynka sonka sonka ham_ schinken jamon jambon prosciut presunto klobas kielbas kiełbas kolbasz wurst parok parky parek salchich sauciss salsicc sosis rezen řízek kotlet schnitzel burcak кур м'яс мяс стейк індич шинк ковбас сосис 鸡 肉 牛排 猪 鶏 豚 ステーキ チキン 닭 고기 치킨 스테이크 햄"],
  ["eggs", "_egg _vajc _vajic _vejc _vejce jajk jajeczn jajec _jajo tojas rantott _eier_ _eier ruhrei rührei _ei_ huevo tortilla_esp oeuf œuf omelet omlet praženic prazenic _uov frittat _ovo telur яйц яєч омлет 蛋 卵 たまご オムレツ 계란 달걀 오믈렛"],
  ["yogurt", "yog jogur joghurt yaourt iogurt _skyr tvaroh twarog twaróg quark cottage turo_ túró requesón requeson ricotta kefir acidko puding pudding budin творог йогурт кефір сир_кисломол 酸奶 ヨーグルト 요거트 요구르트"],
  ["cheese", "cheese _syr_ _syr _sýr _ser_ serek _sajt _kase käse queso fromage formaggi queijo _keju mozzar parmez parmes bryndz bryndza korbacik eidam gouda edam cheddar feta _brie camemb сир бринз 奶酪 芝士 チーズ 치즈"],
  ["milk", "_milk mliek mlék mleko mleka _tej_ _tej milch leche lait_ _lait latte_ leite_ _leite _susu _milk молок 牛奶 ミルク 牛乳 우유"],
  ["sandwich", "sandw sendvi szendv kanapk chlieb chlebick chlebíč chleb chléb kenyer kenyér _brot brötch brotch _pan_ bocad bocat pain_ _pain tartine baguet bagett bageta panino panini _pane_ _pão _pao_ bread toast tost_ _tost hriank rozok rohlik rohlík zemla žemľa bulk_ bulka bułk kifli zsemle semmel wrap tortilla burrito taco _roti хліб бутерб тост лаваш 面包 三明治 吐司 パン サンド トースト 빵 샌드위치 토스트"],
  ["banana", "banan plátano platano 香蕉 バナナ 바나나 _pisang банан"],
  ["apple", "_apple jablk jablc jabłk jablek _alma_ _alma apfel äpfel manzan _pomme_ _pommes_ mela_ _mele_ _maca_ maçã _apel яблук 苹果 りんご リンゴ 사과 fruit ovoc owoc gyumolcs gyümölcs _obst frutt frut_ _fruta buah hrusk hrušk gruszk pear _peach broskyn brzoskw orange_ pomaranc pomeranc pomarańcz naranj grape hrozn winogr szolo berry jahod truskaw eper_ erdbeer fresa fraise fragol фрукт груша ягод виногр апельсин 水果 果物 フルーツ 과일"],
  ["jar", "nut orech ořech orzech dio_ _dió nuss_ nüsse nusse nuez nueces noix noci_ nozes kacang peanut arasid arašíd almond mandl musli müsli granola cereal vlock vločk platk płatk ovsen oves_ owsian zab_ zabk zabp hafer avena avoine aveia oat porridg _kas kasa kaša kaše _honey _med_ _miod jam_ dzem džem lekvar chips cips _crisp popcorn горіх мюсл вівсян каша мед_ чіпс 坚果 燕麦 ナッツ オートミール 견과 오트밀 시리얼"],
  ["box0", "rice _ryz _rýž _ryż rizs reis_ _reis arroz _riz_ _riz riso_ _riso risott nasi_ _nasi рис рисов плов 米饭 饭 ご飯 ライス 弁当 밥 도시락 curry kari_ quinoa kuskus couscous bulgur"],
];
const RX = W.map(([k, w]) => [k, w.split(" ").filter(Boolean).map(x => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC"))]);
export function foodPic(name) {
  const s = " " + String(name || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC").replace(/ł/g, "ł").replace(/[^\p{L}\p{N}]+/gu, " ").trim() + " ";
  for (const [k, w] of RX) for (const x of w) { const q = x.replace(/ł/g, "ł").replace(/_/g, " "); if (s.includes(q)) return k; }
  let h = 0; for (const c of s) h = (h * 31 + c.codePointAt(0)) >>> 0; return "box" + (h % 3);
}
export const FOODS = [...W.map(x => x[0]), "box1", "box2"];
