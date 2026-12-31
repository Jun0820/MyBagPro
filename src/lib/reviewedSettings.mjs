import { applyShaftReport } from './shaftReports.mjs';
import {datedArticle,datedBag} from './december18.mjs';
import {heroScheffler,decemberKorda,revisedBagArticle} from './confirmedBags.mjs';
import { equipmentNotes, observedArticle, observedPackage } from './equipmentNotes.mjs';
import { videoNote } from './videoReports.mjs';
import { applyReport, reportArticle } from './settingReports.mjs';
export const holdNotice = '出典を確認できないため、クラブとボールの掲載を保留しています。';
const profiles = {
  "kaito-onishi": [null, "大西魁斗の2026シーズン基準クラブセッティング。タイトリスト中心の実戦的な構成を掲載しています。"],
  "tomohiro-ishizaka": [null, "デビュー直後から優勝争いに絡むなど、日本男子ツアーで着実に実績を積む期待の若手プレーヤー。"],
  "yuji-igarashi": [2009, "2009年日本オープン練習日で確認できた五十嵐雄二の14本セッティングを掲載しています。"],
  "konosuke-nakazato": [2019, "2019年東建ホームメイトカップで確認できた中里光之介の14本セッティングを掲載しています。"],
  "ryutaro-nagano": [2019, "2019年東建ホームメイトカップで確認できた永野竜太郎の14本セッティングを掲載しています。"],
  "shota-akiyoshi": [2019, "2019年東建ホームメイトカップで確認できた秋吉翔太の14本セッティングを掲載しています。"],
  "daijiro-izumida": [2019, "2019年東建ホームメイトカップ時点で確認できた出水田大二郎の14本セッティングを掲載するプロフィール。"],
  "shunya-takeyasu": [2019, "公開確認できた2019年東建ホームメイトカップ時点の竹安俊也の14本セッティングを掲載するプロフィール。"],
  "eri-okayama": [2021, "2021年アクサレディスで確認できた岡山絵里の14本セッティング。"],
  "nanoko-hayashi": [2021, "2021年時点で公開ソースから14本まで確認できた林菜乃子のクラブセッティング。"],
  "miyuki-takeuchi": [2022, "2022年ダイキンオーキッドレディスで確認できた竹内美雪の14本セッティング。"],
  "yoshimoto-hikaru": [2023, "吉本ひかるのクラブセッティングは、2023年3月のGDO取材で確認できたStealth系ウッド中心の構成です。ロングアイアンを無理に増やさず、FWとUTで距離の階段を作る考え方が参考になります。"],
  "nozomi-uetake": [2023, "2023年ダイキンオーキッドレディスで確認できた植竹希望の14本セッティング。"],
  "katsumasa-miyamoto": [2024, "2024年東建ホームメイトカップで確認できた宮本勝昌の14本セッティングを掲載しています。"],
  "sahith-theegala": [2024, "サヒス・ティーガラの2026シーズン基準クラブセッティング。PING中心の実戦バッグを掲載しています。"],
  "in-gee-chun": [2024, "チョン・インジの2026シーズン基準クラブセッティング。PING中心の実戦セットを掲載しています。"],
  "joaquin-niemann": [2024, "ホアキン・ニーマンの2026シーズン基準クラブセッティング。PING契約を軸にした実戦的なバッグ構成を掲載しています。"],
  "tiger-woods": [2024, "タイガー・ウッズの2026シーズン基準クラブセッティング。近年出場時のセッティングをもとに掲載しています。"],
  "matt-mccarty": [2024, "マット・マッカーティの2024年クラブセッティングを、使用ドライバー、フェアウェイウッド、アイアン、ウェッジ、パター、使用ボールまで14本ベースで確認できるプロフィールです。"],
  "ryosuke-kinoshita": [2024, "2024年ミズノオープン時点で確認できた木下稜介のクラブセッティングを掲載するプロフィール。"],
  "hideto-tanihara": [2024, "2024年東建ホームメイトカップ開幕前日時点で確認できた谷原秀人のクラブセッティングに、GOLF NETWORK SHOWDOWNの番手別距離表を補足したプロフィール。"],
  "taichi-nabetani": [2024, "2024年東建ホームメイトカップ時点で確認できた鍋谷太一の14本のクラブセッティングと使用ボールを掲載するプロフィール。"],
  "thorbjorn-olesen": [2024, "2024年ラアス・アル=ハイマ選手権時点で確認できたトービヨン・オルセンの14本のクラブセッティングを掲載するプロフィール。"],
  "peter-malnati": [2024, "ピーター・マルナチの2024年クラブセッティングを、使用ドライバー、フェアウェイウッド、アイアン、ウェッジ、パター、使用ボールまで14本ベースで確認できるプロフィールです。"],
  "erika-kikuchi": [2024, "菊地絵理香のクラブセッティングは、2024年9月のGDO取材で確認できたTitleist GT3ドライバーと多めのFW構成です。7W・9Wまで活用する構成は、球の高さと安定感を重視するゴルファーにも参考になります。"],
  "patty-tavatanakit": [2024, "パティ・タバタナキットのクラブセッティングは、2024年2月のWITB掲載情報で確認できたPING中心の構成です。飛距離を活かしつつ、G425 Max FWとG425 Hybridで上の番手を整理しています。"],
  "celine-boutier": [2024, "セリーヌ・ブティエのクラブセッティングは、2024年3月のWITB掲載情報で確認できたPXG中心の構成です。3本のハイブリッドで上の番手を整える考え方は、ロングアイアンが苦手なゴルファーにも参考になります。"],
  "wakana-kamiya": [2024, "公開ギア紹介記事をもとに整理した神谷和奏のセッティング。"],
  "haruka-amamoto": [2024, "2024年パナソニックオープンレディースで確認できた天本ハルカの14本セッティング。"],
  "miyuu-abe": [2024, "2024年ミヤギテレビ杯ダンロップ女子オープンで確認できた阿部未悠の14本セッティング。"],
  "miyu-sato": [2024, "2024年スタンレーレディスホンダで確認できた佐藤心結の14本セッティング。"],
  "hikaru-teranishi": [2024, "2024年パナソニックオープン時点で確認できた寺西飛香留の14本セッティング。女子選手では珍しいコブラのキングツアーアイアンを軸にした構成です。"],
  "patrick-cantlay": [2025, "2026年マスターズ出場選手として、パトリック・キャントレーの2025年8月時点で確認できるWITBをもとに整理したクラブセッティングページです。"],
  "corey-conners": [2025, "2026年マスターズ出場選手として、コーリー・コナーズの2025年5月時点で確認できるWITBをもとに整理したクラブセッティングページです。"],
  "max-homa": [2025, "2026年マスターズ出場選手として、マックス・ホーマの2025年9月時点で確認できるWITBをもとに整理したクラブセッティングページです。"],
  "yuwa-kosaihira": [2025, "2025年KBCオーガスタで確認できた小斉平優和の14本セッティングを掲載しています。"],
  "sam-burns": [2025, "2026年マスターズ出場選手として、サム・バーンズの2025年6月時点で確認できるWITBをもとに整理したクラブセッティングページです。"],
  "patrick-reed": [2025, "2026年マスターズ出場選手として、パトリック・リードの契約フリーらしいミックスセッティングをまとめたクラブセッティングページです。"],
  "brian-harman": [2025, "2026年マスターズ出場選手として、ブライアン・ハーマンの軽量かつ継続使用の多いクラブセッティングを整理したページです。"],
  "keegan-bradley": [2025, "2026年マスターズ出場選手として、キーガン・ブラッドリーの2025年トラベラーズ選手権優勝時のWITBに加えて、PGA TOUR公式のクラブヘッドスピード、平均スコア、ベストスコア、飛距離も整理したクラブセッティングページです。"],
  "cameron-smith": [2025, "2026年マスターズ出場選手として、キャメロン・スミスの2025年5月時点で確認できるWITBをもとに整理したクラブセッティングページです。"],
  "thomas-detry": [2025, "トーマス・デトリーの2025年クラブセッティングを、使用ドライバー、ユーティリティ、アイアン、ウェッジ、パター、使用ボールまで14本ベースで確認できるプロフィールです。"],
  "rikuya-hoshino": [2025, "2025年バンテリン東海C時点で確認できた星野陸也の14本のクラブセッティングと使用ボールを掲載するプロフィール。"],
  "collin-morikawa": [2025, "コリン・モリカワの最新クラブセッティングページ。ベイカレント C レクサス時点で確認できた14本の構成に加えて、TaylorMade公式が公開したTrackMan実測データも確認できるように整理しています。"],
  "ludvig-aberg": [2025, "ルドビグ・オーベリの最新クラブセッティングページ。ザ・ジェネシス招待時点で確認できた14本の構成、使用ドライバー、使用ボール、Titleist中心のクラブ構成を確認できるように整理しています。"],
  "sepp-straka": [2025, "2025年プレーヤーズ選手権時点で確認できたセップ・ストラカの14本のクラブセッティングと使用ボールを掲載するプロフィール。"],
  "tony-finau": [2025, "2025年フェデックスセントジュード選手権時点で確認できたトニー・フィナウの14本のクラブセッティングと使用ボールを掲載するプロフィール。"],
  "tom-kim": [2025, "2025年ベイカレント C レクサス時点で確認できたトム・キムの14本のクラブセッティングと使用ボールを掲載するプロフィール。"],
  "takashi-ogiso": [2025, "2025年東建ホームメイトカップ時点で確認できた小木曽喬の14本セッティングを掲載するプロフィール。"],
  "toru-taniguchi": [2025, "2025年東建ホームメイトカップ時点で確認できた谷口徹の14本セッティングを掲載するプロフィール。"],
  "mikiya-akutsu": [2025, "2025年ミズノオープン最終日時点で確認できた阿久津未来也の14本セッティングに、GOLF NETWORK SHOWDOWNの番手別距離表を補足したプロフィール。"],
  "minjee-lee": [2025, "2025年TOTOジャパンクラシック時点で確認できたミンジー・リーの14本のクラブセッティングと使用ボールを掲載するプロフィール。"],
  "yusaku-miyazato": [2025, "2025年の東建ホームメイトカップ取材で確認された14本を掲載。2026年現在の構成を保証するものではありません。"],
  "nick-taylor": [2025, "2025年ソニーオープン時点で確認できたニック・テイラーの14本のクラブセッティングと使用ボールを掲載するプロフィール。"],
  "tomoyo-ikemura": [2025, "2025年リシャール・ミル チャリティトーナメント時点で確認できた池村寛世のクラブセッティングを掲載するプロフィール。"],
  "takamitsu-tokimatsu": [2025, "2025年ブリヂストンオープン時点で確認できた時松源蔵の14本のクラブセッティングと使用ボールを掲載するプロフィール。"],
  "satoshi-kodaira": [2025, "2025年ISPS HANDA 夏の決戦・誰が一番強いんだトーナメント時点で確認できた小平智の14本のクラブセッティングと使用ボールを掲載するプロフィール。"],
  "kazuki-higa": [2025, "2025年ISPS HANDA 夏に爆発どれだけバーディ取れるんだトーナメント時点で確認できた比嘉一貴の14本のクラブセッティングと使用ボールを掲載するプロフィール。"],
  "yuta-sugiura": [2025, "2025年ソニーオープン時点で確認できた杉浦悠太のクラブセッティングを掲載するプロフィール。"],
  "takanori-konishi": [2025, "2025年 前澤杯 MAEZAWA CUPでGDOが確認した小西たかのりのクラブセッティング。Titleist GT2 Driver、Yamaha RMX VD 3W、Callaway Ai Smoke Triple Diamond 5W、Titleist GT2 Utility、T150 Iron、Vokey SM10、Odyssey Ai-ONE Jailbird Mini S、Titleist Pro V1xまで整理しています。"],
  "yosuke-tsukada": [2025, "2025年ダンロップフェニックス時点で確認できた塚田よおすけの14本のクラブセッティングと使用ボールを掲載するプロフィール。"],
  "cameron-young": [2025, "2025年ウィンダム選手権時点で確認できたキャメロン・ヤングの14本のクラブセッティングと使用ボールを掲載するプロフィール。"],
  "yuki-inamori": [2025, "2025年東建ホームメイトカップ時点で確認できた稲森佑貴の14本のクラブセッティングと使用ボールを掲載するプロフィール。"],
  "sami-valimaki": [2025, "2025年ザ・RSMクラシック時点で確認できたサミ・バリマキの14本のクラブセッティングと使用ボールを掲載するプロフィール。"],
  "naoyuki-kataoka": [2025, "2025年日本オープン時点で確認できた片岡尚之の14本セッティングを掲載するプロフィール。"],
  "adam-scott": [2025, "アダム・スコットの最新クラブセッティングページ。日本オープン時点で確認できた14本の構成、使用ドライバー、使用ボール、TitleistとTaylorMadeを軸にしたクラブ構成を確認できるように整理しています。"],
  "momoko-osato": [2025, "みんなのゴルフダイジェストの2025年8月23日公開記事をもとに確認した大里桃子のクラブセッティング。PING G430 LST、G440 MAX FW、G425 MAX FW、G410 HY、Mizuno Pro 243、PING s159/GLIDE 4.0、Odyssey WHITE HOT VERSA SEVEN S、TOUR B Xを整理しました。"],
  "mone-inami": [2025, "2025年ダイキンオーキッドレディス練習日で確認できた稲見萌寧のクラブセッティング。"],
  "lilia-vu": [2025, "リリア・ヴのクラブセッティングは、2025年2月のWITB掲載情報で確認できたTaylorMade、Callaway、Srixon、Titleistを組み合わせた構成です。Apex UWを入れてロングゲームを作る点が特徴です。"],
  "kokone-yoshimoto": [2025, "2025年アクサレディス時点で確認できた吉本ここねの14本構成を掲載しています。"],
  "kano-nakamura": [2025, "2025年樋口久子 三菱電機レディスで確認できた仲村果乃の14本セッティング。"],
  "amiyu-ozeki": [2025, "2025年ミヤギテレビ杯ダンロップ女子オープンで確認できた尾関彩美悠の14本セッティング。"],
  "kotoko-uchida": [2025, "2025年ミヤギテレビ杯ダンロップ女子オープンで確認できた内田ことこのクラブセッティング。"],
  "ayako-kimura": [2025, "2025年富士通レディースで確認できた木村彩子の14本セッティング。"],
  "yuna-araki": [2025, "2025年ゴルフ5レディスで確認できた荒木優奈のクラブセッティング。"],
  "mizuki-oide": [2025, "PING公式の2025年10月時点情報をもとに整理した大出瑞月のクラブセッティング。"],
  "yuuka-yasuda": [2025, "安田祐香の最新クラブセッティングページ。ミヤギテレビ杯ダンロップ女子オープン時点で確認できた14本の構成、使用ドライバー、使用ボールを確認できるように整理しています。"],
  "ayano-yasuda": [2025, "ダンロップ公式の2025年3月時点ギア情報をもとに整理した安田彩乃のクラブセッティング。"],
  "erina-hara": [2025, "原江里菜のクラブセッティングは、2025年12月公開の横田真一チャンネル動画をもとに手動確認した内容を掲載しています。PING G440 MAXの1W・3W・5W、TaylorMade STEALTHの4U〜6U、SRIXON ZX5 Mk IIの6I〜PW、PRGR系ウェッジ、PXG長尺パター、Titleist Pro V1xという、やさしさと実戦性を重視した構成です。"],
  "aoki-serena": [2025, "GDOの2025年KKT杯バンテリンレディス取材をもとに整理した青木瀬令奈の14本セッティング。"],
  "nicolai-hojgaard": [2025, "ニコライ・ホイゴーの最新クラブセッティングページ。チューリッヒクラシック時点で確認できた14本の構成、使用ドライバー、使用ボール、Callaway中心のクラブ構成を確認できるように整理しています。"],
  "rose-zhang": [2025, "Golf Monthlyの2025年4月更新WITBで確認できたローズ・チャンのクラブセッティング。Callaway Elyte Triple Diamondの1W・3W、Paradym Ai Smoke Triple Diamond 5W、X Forged UT、X Forged CB、Vokey SM10、Odyssey Ai One Rossie S、Chrome Tour Xまでを整理しました。"],
  "reika-miyako": [2025, "2025年ミヤギテレビ杯ダンロップ女子オープン時点で確認できた都玲華のクラブセッティング。ドライバー、7W、ハイブリッド2本、コンボアイアンまで細かく確認できます。"],
  "kanazawa-shina": [2025, "GDOの2025年ミヤギテレビ杯ダンロップ女子オープン取材で確認できた金澤志奈のクラブセッティング。TOUR WORLD TR20 460、GSフェアウェイウッド3本、TW717 UT2本、TW757 Vx、TW-W/RM22、WHITE HOT OG、TOUR B XSまでを整理しました。"],
  "higa-mamiko": [2025, "PING公式の2025年3月4日時点で確認できる比嘉真美子の14本セッティング。"],
};
const articles = {
  "kaito-onishi-2026-setting-update": ["kaito-onishi", "大西魁斗のクラブセッティング【2026年最新】"],
  "tomohiro-ishizaka-2026-setting-update": ["tomohiro-ishizaka", "石坂友宏の2026年クラブセッティングを掲載しました"],
  "yuji-igarashi-2026-setting-update": ["yuji-igarashi", "五十嵐雄二のクラブセッティングを掲載しました"],
  "konosuke-nakazato-2026-setting-update": ["konosuke-nakazato", "中里光之介のクラブセッティングを掲載しました"],
  "ryutaro-nagano-2026-setting-update": ["ryutaro-nagano", "永野竜太郎のクラブセッティングを掲載しました"],
  "shota-akiyoshi-2026-setting-update": ["shota-akiyoshi", "秋吉翔太のクラブセッティングを掲載しました"],
  "daijiro-izumida-2019-setting-update": ["daijiro-izumida", "出水田大二郎のクラブセッティングを掲載しました"],
  "shunya-takeyasu-setting-update": ["shunya-takeyasu", "竹安俊也のクラブセッティングを掲載しました"],
  "eri-okayama-setting-update": ["eri-okayama", "岡山絵里のクラブセッティングを掲載しました"],
  "nanoko-hayashi-2026-setting-update": ["nanoko-hayashi", "林菜乃子のクラブセッティングを更新しました"],
  "miyuki-takeuchi-setting-update": ["miyuki-takeuchi", "竹内美雪のクラブセッティングを掲載しました"],
  "yoshimoto-hikaru-verified-setting-update": ["yoshimoto-hikaru", "吉本ひかるのクラブセッティングを公開｜Stealth系ウッドとUT構成"],
  "nozomi-uetake-2026-setting-update": ["nozomi-uetake", "植竹希望のクラブセッティングを掲載しました"],
  "katsumasa-miyamoto-2026-setting-update": ["katsumasa-miyamoto", "宮本勝昌のクラブセッティングを掲載しました"],
  "sahith-theegala-2026-setting-update": ["sahith-theegala", "サヒス・ティーガラのクラブセッティング【2026年最新】"],
  "in-gee-chun-2026-setting-update": ["in-gee-chun", "チョン・インジのクラブセッティング【2026年最新】"],
  "joaquin-niemann-2026-setting-update": ["joaquin-niemann", "ホアキン・ニーマンのクラブセッティング【2026年最新】"],
  "tiger-woods-2026-setting-update": ["tiger-woods", "タイガー・ウッズのクラブセッティング【2026年最新】"],
  "matt-mccarty-2024-setting-update": ["matt-mccarty", "マット・マッカーティ クラブセッティング 2024年版 14本と使用ドライバー"],
  "ryosuke-kinoshita-2024-setting-update": ["ryosuke-kinoshita", "木下稜介の2024年クラブセッティングを掲載しました"],
  "hideto-tanihara-2024-setting-update": ["hideto-tanihara", "谷原秀人の2024年クラブセッティングを掲載しました"],
  "taichi-nabetani-2024-setting-update": ["taichi-nabetani", "鍋谷太一の2024年クラブセッティングを掲載しました"],
  "thorbjorn-olesen-2024-setting-update": ["thorbjorn-olesen", "トービヨン・オルセンの2024年クラブセッティングを掲載しました"],
  "peter-malnati-2024-setting-update": ["peter-malnati", "ピーター・マルナチ クラブセッティング 2024年版 14本と使用ドライバー"],
  "erika-kikuchi-verified-setting-update": ["erika-kikuchi", "菊地絵理香のクラブセッティングを公開｜7W・9Wまで使う安定型"],
  "patty-tavatanakit-verified-setting-update": ["patty-tavatanakit", "パティ・タバタナキットのクラブセッティングを公開｜PING中心の飛距離型"],
  "celine-boutier-verified-setting-update": ["celine-boutier", "セリーヌ・ブティエのクラブセッティングを公開｜PXG中心の実戦型"],
  "wakana-kamiya-2026-setting-update": ["wakana-kamiya", "神谷和奏のクラブセッティングを掲載しました"],
  "haruka-amamoto-2026-setting-update": ["haruka-amamoto", "天本ハルカの最新クラブセッティングを掲載しました"],
  "miyuu-abe-2026-setting-update": ["miyuu-abe", "阿部未悠の最新クラブセッティングを掲載しました"],
  "miyu-sato-2026-setting-update": ["miyu-sato", "佐藤心結の最新クラブセッティングを掲載しました"],
  "hikaru-teranishi-setting-update": ["hikaru-teranishi", "寺西飛香留の最新確認クラブセッティングを掲載しました"],
  "patrick-cantlay-2026-setting-update": ["patrick-cantlay", "パトリック・キャントレーのクラブセッティング【2026年マスターズ出場】"],
  "corey-conners-2026-setting-update": ["corey-conners", "コーリー・コナーズのクラブセッティング【2026年マスターズ出場】"],
  "max-homa-2026-setting-update": ["max-homa", "マックス・ホーマのクラブセッティング【2026年マスターズ出場】"],
  "yuwa-kosaihira-2026-setting-update": ["yuwa-kosaihira", "小斉平優和のクラブセッティングを掲載しました"],
  "sam-burns-2026-setting-update": ["sam-burns", "サム・バーンズのクラブセッティング【2026年マスターズ出場】"],
  "patrick-reed-2026-setting-update": ["patrick-reed", "パトリック・リードのクラブセッティング【2026年マスターズ出場】"],
  "brian-harman-2026-setting-update": ["brian-harman", "ブライアン・ハーマンのクラブセッティング【2026年マスターズ出場】"],
  "keegan-bradley-2026-setting-update": ["keegan-bradley", "キーガン・ブラッドリーのクラブセッティング【2026年マスターズ出場】｜PGA TOUR公式スタッツを追加"],
  "cameron-smith-2026-setting-update": ["cameron-smith", "キャメロン・スミスのクラブセッティング【2026年マスターズ出場】"],
  "thomas-detry-2025-setting-update": ["thomas-detry", "トーマス・デトリー クラブセッティング 2025年版 14本と使用ドライバー"],
  "rikuya-hoshino-2025-setting-update": ["rikuya-hoshino", "星野陸也の2025年クラブセッティングを掲載しました"],
  "collin-morikawa-2025-setting-update": ["collin-morikawa", "コリン・モリカワの最新クラブセッティングを掲載しました｜使用ドライバー・14本構成を確認"],
  "ludvig-aberg-2025-setting-update": ["ludvig-aberg", "ルドビグ・オーベリの最新クラブセッティングを掲載しました｜使用ドライバー・14本構成を確認"],
  "sepp-straka-2025-setting-update": ["sepp-straka", "セップ・ストラカの2025年クラブセッティングを掲載しました"],
  "tony-finau-2025-setting-update": ["tony-finau", "トニー・フィナウの2025年クラブセッティングを掲載しました"],
  "tom-kim-2025-setting-update": ["tom-kim", "トム・キムの2025年クラブセッティングを掲載しました"],
  "takashi-ogiso-2025-setting-update": ["takashi-ogiso", "小木曽喬の2025年クラブセッティングを掲載しました"],
  "toru-taniguchi-2025-setting-update": ["toru-taniguchi", "谷口徹の2025年クラブセッティングを掲載しました"],
  "mikiya-akutsu-2025-setting-update": ["mikiya-akutsu", "阿久津未来也の2025年クラブセッティングを掲載しました"],
  "minjee-lee-2025-setting-update": ["minjee-lee", "ミンジー・リーの2025年クラブセッティングを掲載しました"],
  "nick-taylor-2025-setting-update": ["nick-taylor", "ニック・テイラーの2025年クラブセッティングを掲載しました"],
  "tomoyo-ikemura-2025-setting-update": ["tomoyo-ikemura", "池村寛世の2025年クラブセッティングを掲載しました"],
  "takamitsu-tokimatsu-2025-setting-update": ["takamitsu-tokimatsu", "時松源蔵の2025年クラブセッティングを掲載しました"],
  "satoshi-kodaira-2025-setting-update": ["satoshi-kodaira", "小平智の2025年クラブセッティングを掲載しました"],
  "kazuki-higa-2025-setting-update": ["kazuki-higa", "比嘉一貴の2025年クラブセッティングを掲載しました"],
  "yuta-sugiura-2025-setting-update": ["yuta-sugiura", "杉浦悠太の2025年クラブセッティングを掲載しました"],
  "takanori-konishi-2025-setting-update": ["takanori-konishi", "小西たかのりのクラブセッティングを掲載｜Titleist中心の14本"],
  "yosuke-tsukada-2025-setting-update": ["yosuke-tsukada", "塚田よおすけの2025年クラブセッティングを掲載しました"],
  "cameron-young-2025-setting-update": ["cameron-young", "キャメロン・ヤングの2025年クラブセッティングを掲載しました"],
  "yuki-inamori-2025-setting-update": ["yuki-inamori", "稲森佑貴の2025年クラブセッティングを掲載しました"],
  "sami-valimaki-2025-setting-update": ["sami-valimaki", "サミ・バリマキの2025年クラブセッティングを掲載しました"],
  "naoyuki-kataoka-2025-setting-update": ["naoyuki-kataoka", "片岡尚之の2025年クラブセッティングを掲載しました"],
  "adam-scott-2025-setting-update": ["adam-scott", "アダム・スコットの最新クラブセッティングを掲載しました｜使用ドライバー・14本構成を確認"],
  "momoko-osato-2026-setting-update": ["momoko-osato", "大里桃子のクラブセッティングを更新しました"],
  "mone-inami-2026-setting-update": ["mone-inami", "稲見萌寧の最新クラブセッティングを掲載しました"],
  "lilia-vu-verified-setting-update": ["lilia-vu", "リリア・ヴのクラブセッティングを公開｜Apex UWとSrixonアイアン"],
  "kokone-yoshimoto-2026-setting-update": ["kokone-yoshimoto", "吉本ここねのクラブセッティングを掲載しました"],
  "kano-nakamura-2026-setting-update": ["kano-nakamura", "仲村果乃の最新クラブセッティングを掲載しました"],
  "amiyu-ozeki-2026-setting-update": ["amiyu-ozeki", "尾関彩美悠の最新クラブセッティングを掲載しました"],
  "kotoko-uchida-2026-setting-update": ["kotoko-uchida", "内田ことこの最新クラブセッティングを掲載しました"],
  "ayako-kimura-2026-setting-update": ["ayako-kimura", "木村彩子の最新クラブセッティングを掲載しました"],
  "yuna-araki-2026-setting-update": ["yuna-araki", "荒木優奈のクラブセッティングを掲載しました"],
  "mizuki-oide-2026-setting-update": ["mizuki-oide", "大出瑞月のクラブセッティングを掲載しました"],
  "yuuka-yasuda-2026-setting-update": ["yuuka-yasuda", "安田祐香の最新クラブセッティングを掲載しました｜14本構成と使用ボールを確認"],
  "ayano-yasuda-2026-setting-update": ["ayano-yasuda", "安田彩乃のクラブセッティングを掲載しました"],
  "erina-hara-2026-setting-update": ["erina-hara", "原江里菜のクラブセッティングを手動確認データで更新しました"],
  "aoki-serena-2026-setting-update": ["aoki-serena", "青木瀬令奈の最新クラブセッティングを更新しました"],
  "nicolai-hojgaard-2025-setting-update": ["nicolai-hojgaard", "ニコライ・ホイゴーの最新クラブセッティングを掲載しました｜使用ドライバー・14本構成を確認"],
  "rose-zhang-2025-setting-update": ["rose-zhang", "ローズ・チャンのクラブセッティングを更新しました"],
  "reika-miyako-setting-update": ["reika-miyako", "都玲華の最新確認クラブセッティングを掲載しました"],
  "kanazawa-shina-2025-setting-update": ["kanazawa-shina", "金澤志奈のクラブセッティングを更新しました"],
  "higa-mamiko-2026-setting-update": ["higa-mamiko", "比嘉真美子の最新クラブセッティングを更新しました"],
};

// Reviewed 2026-12-13. Match only the reviewed revision so a new report can supersede it.
export function reviewProfile(row) {
  const record = profiles[row.slug];
  if (!record || row.summary !== record[1]) return row;
  const [year] = record;
  if (!year) return { ...row, season_year: null, ball_name: null, feature_1: '使用クラブ確認中',
    feature_2: null, feature_3: null, summary: holdNotice };
  return { ...row, season_year: year,
    summary: row.summary.replace(/最新クラブ|2026シーズン基準クラブ/g, year+'年のクラブ'),
    feature_1: row.feature_1?.replace('最新確認は', '取材年は') ?? null };
}

export function reviewArticle(row) {
  if(row.slug==='iron-set-from-6-or-7-iron-amateur-2026' && row.title==='アイアンは何番から入れる？6番・7番スタートの考え方'
      && row.body?.includes('## まず結論') && row.body.includes('## プロのセッティングから学ぶこと')){
    const intro=row.body.slice(0,row.body.indexOf('アイアンセットは5番から入れるもの'));
    const middle=row.body.slice(row.body.indexOf('## 5番アイアンを抜く判断基準'),row.body.indexOf('## プロのセッティングから学ぶこと'));
    return {...row,title:'アイアンは何番から？ 5番を抜いて6番・7番から組むときのUTと7Wの選び方',
      excerpt:'5番と6番の飛距離が変わらないとき、次に試すのはUTか7Wか。芝から各5球を打ち、キャリーと止まり方でアイアンを何番から入れるか判断します。',
      body:intro+`## 5番・6番・7番を芝から5球ずつ打つ

たとえばキャリーの中央値が7番で140ヤード、6番で150ヤード、5番で152ヤードなら、6番と5番の差は2ヤードです。これは判断のための仮の数字です。自分の記録でも同じように距離が重なるなら、5番を抜いた枠でUTと7Wを試してみましょう。

| 芝から打った結果 | 一番長いアイアンの候補 | 比べるクラブ |
| --- | --- | --- |
| 5番と6番で落下地点が分かれる | 5番 | 今の5番と同じ距離を狙うUT |
| 5番が6番とほぼ同じ場所に落ちる | 6番 | UTと7W |
| 6番も7番に近く、球が低い | 7番 | 高ロフトのUTと9W |

ミスも含めて短い順に並べ、3球目の距離を使います。転がって届く球と、手前の池を越えてグリーンに止まる球は分けて記録してください。

`+middle+`## 5Uの下に何を入れる？ 実際の2例

[政田夢乃の2026年開幕戦](/pros/yumeno-masada)では、5U（25°）の次は6番アイアン。[金田久美子の2024年の本人動画で紹介された14本](/pros/kaneda-kumiko)では、5U（26°）の下に6U（30°）を入れ、アイアンは8番からです。

同じ5Uでも、その下に必要なクラブは変わります。最後に、いちばん長いアイアンとその上の候補を交互に打ち、狙う距離を打ち分けられるか確かめてください。

[G430の5Uとアイアンの組み合わせを比較する](/articles/g430-hybrid-26-pros)`};
  }
  if (row.slug==='katsumasa-miyamoto-2026-setting-update' &&
      row.title==='宮本勝昌の使用クラブ｜試作のBX2HTと4番からの200CB＋' &&
      row.body?.includes('2026年9月24日') && row.body.includes('初出は2026-04-10')) {
    return reportArticle({...row,published_at:'2026-04-10'},'katsumasa-miyamoto');
  }
  if(row.slug==='hideki-matsuyama-2026-setting-update' && row.title==='松山英樹のクラブセッティングを更新｜Tour AD FI投入を反映'){
    return reportArticle(row,'hideki-matsuyama');
  }
  if(row.slug==='aoki-serena-2026-setting-update' && row.title==='青木瀬令奈の使用クラブ｜5Wから9Wまでゼクシオ14＋を採用'){
    return reportArticle({...row,published_at:'2026-04-20'},'aoki-serena');
  }
  const revision=datedArticle(row) || revisedBagArticle(row);
  if(revision)return revision;
  if(row.slug==='riki-kawamoto-2026-setting-update' && row.title==='河本 力の2026年クラブセッティングを更新しました'){
    return {...row,title:'河本力のミニドライバーは13.5°｜1Wと3UTの間をどうつなぐ？',
      excerpt:'河本力が2026年の東建ホームメイトカップで使ったのは、10.5°のQUANTUM ◆◆◆と13.5°のELYTE MINI。次の長いクラブは18°の3UTです。',
      published_at:'2026-12-17T10:40:00Z',
      body:`## 1Wとミニドライバーの差は3°

GDOが取材した14本にフェアウェイウッドはなく、1Wと3UTの間にミニドライバーが入っています。1Wとミニは同じVENTUS BLACKで、フレックスはいずれもTXです。ミニの方が重い仕様ですが、取材資料からシャフトの正確なモデル番号までは特定できません。

## 3Wと入れ替える前に試すこと

13.5°のミニから18°の3UTまでは4.5°差です。ロフトだけで飛距離の間隔は決まりません。手持ちの3Wとミニを比べるなら、まずティーから各5球を打ち、左右の散らばりを比べてください。

次に芝の上から、3UTより長いキャリーを安定して出せるかを確認します。ティーでは差が出ても芝からの距離が重なるなら、長い第2打に使う3Wを残す理由になります。

## アイアンとパターの型名

4〜6番はAPEX MBの試作、7〜9番は同シリーズのツアーバージョンです。パターはオデッセイ DAMASCUS MILLED #7 CH。取材時の記録で、その後の変更は未確認です。

## 出典

[GDO 河本力のクラブセッティング・2026年東建ホームメイトカップ](https://news.golfdigest.co.jp/players/setting/18052/2026/1/)

2026年12月17日改訂。初出は2026年5月21日。試打の手順はMyBagPro編集部の提案です。`};
  }
  if(row.slug==='karen-fujita-2026-setting-update' && row.title==='藤田かれんのクラブセッティングを掲載しました')return reportArticle(row,'karen-fujita');
  if (row.slug === 'shiho-kuwaki-2026-setting-update' && row.title === '桑木志帆の2026年クラブセッティングを更新しました') return reportArticle(row,'shiho-kuwaki');
  const record = articles[row.slug];
  if (!record || row.title !== record[1] || row.body.startsWith('資料年：')) return row;
  const [slug] = record;
  const updated = reportArticle(row,slug);
  if (updated !== row) return updated;
  const [year] = profiles[slug];
  if (!year) {
    const notice = '掲載していたクラブ構成の出典を確認できないため、詳細の掲載を保留しています。';
    return { ...row, title: (row.related_profile_name || row.title.split('の')[0]) + 'の使用クラブについて', season_year: null, excerpt: notice, body: notice };
  }
  const dated = text => (text || '').replace(/最新確認クラブ|最新クラブ/g, 'クラブ')
    .replace(/最新公開セッティング/g, 'セッティング').replace(/現在の/g, '当時の')
    .replace(/2026シーズン基準で/g, '').replace(/2026シーズン基準/g, year+'年の').replace(/最新(?=WITB|セッティング)/g, '').replace(/確認できた最新の公開ソースベースで掲載しています。/g, '')
    .replace(/2026年マスターズ出場時点で参照/g, 'マスターズ出場時に参照');
  const note = videoNote(slug);
  const supplement = note ? '\n\n## 本人の動画解説（掲載一覧とは別の記録）\n\n'+note.text+'\n\n['+note.title+']('+note.url+')\n\n## '+year+'年の掲載記録' : '';
  if (equipmentNotes[slug]) return observedArticle(row,slug,year,dated(row.body));
  const title = dated(row.title).replace(/【2026年最新】|【2026年マスターズ出場】/g,'');
  return { ...row, season_year: year, title: title.includes(year+'年') ? title : title+'（'+year+'年資料）',
    excerpt: year+'年の資料に基づく記録です。'+dated(row.excerpt),
    body: '資料年：'+year+'年。現在の使用クラブは未確認です。'+supplement+'\n\n'+dated(row.body) };
}

// Match the recorded setup, never derive a product number from a mass range.
function documentedShafts(entry) {
  const {profile,bagItems}=entry;
  if (!bagItems?.length) return entry;
  const mizuno='https://jpn.mizuno.com/players/golf/kokunai_men/sugiurayuta';
  const items=bagItems.map(c=>{
    const slot=c.spec_label || (c.category==='Driver'?'1W':'');
    if (!c.shaft_model || !c.source_note) return c;
    // Only accept a single, explicit model + number + matching flex in this club's note.
    const base=c.shaft_model==='SPEEDER NX Gold'?'NXゴールド':c.shaft_model;
    if (/^(Tour AD (FI|DI|HYBRID)|Diamana (WS|WB|Prototype)|NXゴールド|ALTA CB BLUE)$/i.test(base)) {
      const matches=[...c.source_note.matchAll(new RegExp(base+'([ -][0-9]{1,3}) *(TX|SR|S|X|R)(?![A-Z0-9])','gi'))];
      if (matches.length===1 && matches[0][2]===c.shaft_flex)
        return {...c,shaft_model:c.shaft_model+matches[0][1]};
    }
    if (profile.season_year!==2026 || c.shaft_flex!=='X') return c;
    if (profile.slug==='yuta-sugiura' && c.shaft_model==='26 VENTUS TR BLUE' && ['1W','3T'].includes(slot)) {
      const model=c.shaft_model+(slot==='1W'?' 7':' 8');
      if (c.source_note!=='2026年・アドベンドヘルス選手権のGDO取材' ||
          c.model_name!==(slot==='1W'?'D-132':'JPX ONE') || (slot==='3T' && c.loft_label!=='15°')) return c;
      return {...c,shaft_model:model,source_note:c.source_note+'。シャフト番号はミズノ公式（2026年8月23日現在）の'+(slot==='1W'?'1W':'3W・15°')+'の記載。'};
    }
    if (profile.slug==='rory-mcilroy' && c.shaft_model==='Ventus Black' && ['1W','3W','5W'].includes(slot)) {
      if (!c.source_note?.includes('2026年マスターズ優勝WITB') ||
          !entry.sources.some(s=>s.source_url.includes('/776282/'))) return c;
      return {...c,shaft_model:c.shaft_model+' '+({'1W':6,'3W':8,'5W':9})[slot]};
    }
    return c;
  });
  if (items.every((c,i)=>c===bagItems[i])) return entry;
  const sources=profile.slug==='yuta-sugiura' && !entry.sources.some(s=>s.source_url===mizuno)
    ? [...entry.sources,{profile_id:profile.id,source_type:'article',source_title:'ミズノ公式 杉浦悠太 使用クラブ（2026年8月23日）',source_url:mizuno,checked_at:'2026-12-20T07:13:00Z',notes:'1Wと3Wのシャフト番号'}]
    : entry.sources;
  return {...entry,bagItems:items,sources};
}

export function reviewPackage(entry) {
  return applyShaftReport(documentedShafts(reviewSetting(entry)));
}

function reviewSetting(entry) {
  if(entry.profile.slug==='scottie-scheffler' && entry.profile.summary?.startsWith('スコッティ・シェフラーの2026年クラブセッティングを、優勝時WITB') &&
      entry.sources.some(s=>s.source_url?.includes('/772379/')))return heroScheffler(entry);
  entry=datedBag(entry);
  const { profile } = entry;
  if(profile.slug==='nelly-korda' && profile.season_year===2026 && (
      profile.summary?.startsWith('ネリー・コルダの2026年クラブセッティングを、2026年6月のTaylorMade公式') ||
      (profile.summary?.startsWith('2026年9月10日のテーラーメイド公式発表で確認できた12本') &&
       entry.sources.some(s=>s.source_url?.includes('/1802821-')))))return decemberKorda(entry);
  if(profile.slug==='riki-kawamoto' && profile.season_year===2026 && profile.summary?.startsWith('東建ホームメイトカップ時点で確認できた河本 力')){
    return {...entry,bagItems:entry.bagItems.map(c=>c.category==='Driver' && c.spec_label==='1W' &&
      c.model_name==='ELYTE(エリート) MINI ドライバー' && c.loft_label==='13.5°' ? {...c,spec_label:'Mini'} : c)};
  }
  if (profile.slug === 'yuji-igarashi' && profile.birth_date === '1984-04-23') {
    entry = { ...entry, profile: { ...profile, birth_date: '1968-08-28', height_cm: 170, birthplace: '埼玉県' },
      sources: entry.sources.map(s => s.source_url === 'https://www.jgto.org/player/14530/profile'
        ? { ...s, source_url: 'https://www.jgto.org/player/2063/profile', checked_at: '2026-12-14T04:40:00Z', notes: '生年月日、身長、出身地を確認。' } : s) };
  }
  const updated = applyReport(entry);
  if (updated !== entry) return updated;
  const reviewed = reviewProfile(entry.profile);
  if (reviewed.summary === holdNotice) return { profile: reviewed, bagItems: [], sources: [] };
  if (equipmentNotes[profile.slug] && profile.summary === profiles[profile.slug][1]) {
    return observedPackage(entry,reviewed);
  }
  const note = videoNote(profile.slug);
  if (note && profile.summary === profiles[profile.slug][1] && !entry.sources.some(s=>s.source_url===note.url)) {
    const intro = profile.slug === 'kanazawa-shina' ? '番手一覧は2025年ミヤギテレビ杯ダンロップ女子オープン取材時の記録です。' :
      '番手一覧は'+reviewed.season_year+'年の記録です。';
    return { ...entry, profile: {...reviewed, summary:intro+note.text},
      sources:[...entry.sources,{profile_id:profile.id,source_type:'youtube',source_title:note.title,
        source_url:note.url,checked_at:'2026-12-14T04:40:00Z',notes:'一覧とは別の記録です。'+note.text}] };
  }
  return { ...entry, profile: reviewed };
}
