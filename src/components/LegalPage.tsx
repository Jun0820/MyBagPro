import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export const LegalPage = ({ type }: { type: 'privacy' | 'terms' }) => {
    const { hash } = useLocation();
    useEffect(() => {
        if (type !== 'terms' || hash !== '#data-use') return;
        const frame = requestAnimationFrame(() => document.getElementById('data-use')?.scrollIntoView());
        return () => cancelAnimationFrame(frame);
    }, [type, hash]);
    return (
        <article className="mx-auto max-w-3xl overflow-hidden rounded-2xl bg-white shadow-sm">
            <h1 className="bg-trust-navy p-6 text-2xl font-bold text-white">
                {type === 'privacy' ? 'プライバシーポリシー' : '利用規約'}
            </h1>
            <div className="p-5 text-sm leading-relaxed text-slate-700 md:p-8">
                {type === 'privacy' ? <PrivacyPolicyContent /> : <TermsContent />}
            </div>
        </article>
    );
};

const PrivacyPolicyContent = () => (
    <div className="space-y-6">
        <section>
            <h3 className="font-bold text-lg text-trust-navy mb-2">1. はじめに</h3>
            <p>
                My Bag Pro（以下「本サービス」）は、個人情報の保護に関する法律（個人情報保護法）を遵守し、
                お客様の個人情報を適切に取り扱います。
            </p>
        </section>

        <section>
            <h3 className="font-bold text-lg text-trust-navy mb-2">2. 収集する情報</h3>
            <ul className="list-disc pl-5 space-y-1">
                <li>お名前、メールアドレス（アカウント登録時）</li>
                <li>年齢、性別、身長（診断の精度向上のため）</li>
                <li>ゴルフに関する情報（使用クラブ、スイングデータ等）</li>
                <li>診断履歴</li>
            </ul>
        </section>

        <section>
            <h3 className="font-bold text-lg text-trust-navy mb-2">3. 利用目的</h3>
            <ul className="list-disc pl-5 space-y-1">
                <li>ゴルフ用品の診断・推奨サービスの提供</li>
                <li>サービスの改善・新機能の開発</li>
                <li>お問い合わせへの対応</li>
                <li>統計データの作成（個人を特定しない形式）</li>
            </ul>
        </section>

        <section>
            <h3 className="font-bold text-lg text-trust-navy mb-2">4. 第三者提供</h3>
            <p>
                お客様の同意なく、個人情報を第三者に提供することはありません。
                ただし、法令に基づく場合を除きます。
            </p>
        </section>

        <section>
            <h3 className="font-bold text-lg text-trust-navy mb-2">5. 安全管理措置</h3>
            <p>
                個人情報への不正アクセス、紛失、破壊、改ざん、漏洩を防ぐため、
                適切な技術的・組織的安全管理措置を講じます。
            </p>
        </section>

        <section>
            <h3 className="font-bold text-lg text-trust-navy mb-2">6. 開示・訂正・削除</h3>
            <p>
                お客様は、ご自身の個人情報の開示、訂正、削除を請求する権利を有します。
                ご希望の場合は、support@funrecipe.co.jp までメールでご連絡ください。
            </p>
        </section>

        <section>
            <h3 className="font-bold text-lg text-trust-navy mb-2">7. Cookieの使用</h3>
            <p>
                本サービスでは、ユーザー体験向上のためにCookieを使用する場合があります。
                ブラウザの設定により、Cookieを無効にすることが可能です。
            </p>
        </section>

        <section>
            <h3 className="font-bold text-lg text-trust-navy mb-2">8. 写真・外部メディアの掲載</h3>
            <p>
                本サービスでは、Wikimedia Commons など再利用条件が確認できる写真素材、または選手本人・公式アカウントに紐づく公開プロフィール画像や公式リンク情報を表示する場合があります。
                権利は各権利者に帰属し、掲載形式や表示内容に関するお問い合わせがある場合は、確認のうえ修正または非表示対応を行います。
            </p>
        </section>

        <section>
            <h3 className="font-bold text-lg text-trust-navy mb-2">9. お問い合わせ</h3>
            <p>
                個人情報の取り扱いに関するお問い合わせは、support@funrecipe.co.jp までメールでご連絡ください。
            </p>
        </section>

        <p className="text-xs text-slate-400 mt-6">最終更新日: 2026年2月2日</p>
    </div>
);

const TermsContent = () => (
    <div className="space-y-6">
        <section>
            <h3 className="font-bold text-lg text-trust-navy mb-2">第1条（適用）</h3>
            <p>
                本規約は、MyBagProおよびGolf ID（以下「本サービス」）の利用に関する条件を定めるものです。
                ユーザーは、本規約に同意の上、本サービスをご利用ください。
            </p>
        </section>

        <section>
            <h3 className="font-bold text-lg text-trust-navy mb-2">第2条（サービス内容）</h3>
            <p>
                本サービスは、選手の使用クラブ情報の掲載、プロフィールやクラブ構成の登録・共有、AIを活用したゴルフ用品の診断・推奨サービスを提供します。
                診断結果は参考情報であり、購入の最終決定はユーザー自身の判断で行ってください。
            </p>
        </section>

        <section>
            <h3 className="font-bold text-lg text-trust-navy mb-2">第3条（利用料金）</h3>
            <p>
                本サービスの基本機能は無料でご利用いただけます。
                将来的に有料機能を提供する場合は、事前にお知らせいたします。
            </p>
        </section>

        <section>
            <h3 className="font-bold text-lg text-trust-navy mb-2">第4条（禁止事項）</h3>
            <ul className="list-disc pl-5 space-y-1">
                <li>法令または公序良俗に違反する行為</li>
                <li>本サービスの運営を妨害する行為</li>
                <li>他のユーザーまたは第三者の権利を侵害する行為</li>
                <li>虚偽の情報を登録する行為</li>
                <li>次条で認める利用を除き、運営者の許可なく本サービスを商業目的で使用する行為</li>
            </ul>
        </section>

        <section id="data-use" className="scroll-mt-28 space-y-3">
            <h3 className="font-bold text-lg text-trust-navy">第4条の2（掲載データの利用条件）</h3>
            <p>公開ページの閲覧、リンクの共有、クラブ選びや調査の参考にすることは自由です。独自に裏付けた事実を、ご自身の表現で紹介することもできます。</p>
            <p>選手別のクラブ構成、スペック表、記事、公開プロフィールなどの掲載情報について、運営者の事前の許可なく次の行為を行うことを禁止します。</p>
            <ul className="list-disc pl-5 space-y-2">
                <li>データベースの構築、同種のサービスの提供、第三者への販売・提供を目的に、スクレイピングやクローラーなどを使って情報を自動で大量に取得すること</li>
                <li>掲載情報をまとめて転載、複製または再配布すること（手作業による場合を含みます）</li>
            </ul>
            <p>この制限は、ご自身の投稿の再利用や、著作権法上認められる引用など法令で許される利用を妨げません。引用する際は引用部分を明確に区別し、サイト名と該当ページのURLを出所として明示してください。</p>
            <p>利用許諾のご相談は、対象ページ、利用目的、取得方法と件数を添えて、<a className="break-all underline" href="mailto:support@funrecipe.co.jp">support@funrecipe.co.jp</a> までお寄せください。</p>
        </section>

        <section>
            <h3 className="font-bold text-lg text-trust-navy mb-2">第5条（免責事項）</h3>
            <p>
                本サービスが提供する診断結果はAIによる参考情報であり、
                その正確性・完全性を保証するものではありません。
                診断結果に基づく購入・使用については、ユーザー自身の責任で行ってください。
            </p>
        </section>

        <section>
            <h3 className="font-bold text-lg text-trust-navy mb-2">第6条（サービスの変更・中止）</h3>
            <p>
                当社は、事前の通知なく本サービスの内容を変更、または提供を中止することがあります。
                これによりユーザーに損害が生じた場合でも、当社は責任を負いません。
            </p>
        </section>

        <section>
            <h3 className="font-bold text-lg text-trust-navy mb-2">第7条（準拠法・管轄）</h3>
            <p>
                本規約は日本法に準拠し、本サービスに関する紛争は東京地方裁判所を第一審の専属的合意管轄裁判所とします。
            </p>
        </section>

        <p className="text-xs text-slate-400 mt-6">最終更新日 2026年12月14日</p>
    </div>
);

export default LegalPage;
