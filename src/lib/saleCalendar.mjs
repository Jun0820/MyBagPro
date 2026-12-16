// End boundaries are exclusive. No recurrence without a fresh editorial check.
const offers=[
  {id:'rakuten-20261218',shop:'RAKUTEN',label:'楽天市場',title:'ご愛顧感謝デー',
    start:'2026-12-18T00:00:00+09:00',end:'2026-12-19T00:00:00+09:00',
    period:'12/18 0:00〜23:59',
    note:'購入前のエントリーが必要です。通常分を含めゴールド2倍、プラチナ3倍、ダイヤモンド4倍。特典は期間限定で上限1,000ポイント。一部対象外です。'},
  {id:'yahoo-20261218',shop:'YAHOO',label:'Yahoo!ショッピング',title:'超PayPay祭',
    start:'2026-12-18T00:00:00+09:00',end:'2026-12-21T02:00:00+09:00',
    period:'12/18 0:00〜12/21 1:59',
    note:'期間中にエントリーし、同じIDで対象のBONUS商品を合計5,000円以上決済すると＋4％、2万円以上で＋7％。期間限定ポイントで上限7,000円相当。対象外商品との同時注文に注意。'},
];
export function saleCalendar(now){
  return offers.filter(o=>now<Date.parse(o.end)).map(o=>({...o,status:now<Date.parse(o.start)?'予告':'開催中'}));
}
export function membershipNote(now){
  return now<Date.parse('2027-01-01T00:00:00+09:00')
    ?'新規入会時にセール・クリアランス品向け10％割引クーポン。登録から30日間有効。対象品は公式で確認してください。'
    :'新規入会特典の対象商品と有効期限を公式で確認できます。';
}
