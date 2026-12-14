import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "也在场 - 用户服务协议",
  description: "也在场 App 用户服务协议",
};

export default function TermsPage() {
  return (
    <main lang="zh-Hans" className="min-h-screen bg-[var(--page-bg)] px-6 py-12">
      <article className="mx-auto max-w-[640px] font-[var(--font-sans)] text-[var(--text-primary)]">
        <h1 className="text-[28px] font-bold leading-tight">用户服务协议</h1>
        <p className="mt-2 text-[13px] text-[var(--text-secondary)]">
          首次生效于 2026 年 5 月 26 日 &nbsp;|&nbsp; 更新于 2026 年 12 月 14 日
        </p>

        <p className="mt-8 text-[15px] leading-relaxed text-[var(--text-secondary)]">
          欢迎使用「也在场」（以下简称“本应用”）。使用本应用即表示您同意以下条款。如不同意，请停止使用。
        </p>

        <Section title="1. 服务说明">
          <p>您可以在「也在场」记录演出、整理现场照片、查看观演统计和生成分享卡片。演出记录默认保存在本机，您可以自行决定是否开启 iCloud 同步。</p>
          <p>您可以离线手动录入演出。联网查询到的场次、歌单和图片等信息来自公开资料，可能发生变化，请在保存前核对。演出安排以主办方公布的信息为准。</p>
        </Section>

        <Section title="2. 账户与使用">
          <ul className="list-disc space-y-2 pl-5">
            <li>记录演出无需注册「也在场」账户。使用 iCloud 同步或在 App Store 购买会员时，需要使用相应的 Apple 账户。</li>
            <li>您应确保设备安全，因设备丢失导致的数据丢失，我们不承担责任。</li>
            <li>您不得将本应用用于任何违反法律法规的用途。</li>
          </ul>
        </Section>

        <Section title="3. 免费版与会员服务">
          <ul className="list-disc space-y-2 pl-5">
            <li>免费版最多可记录 20 场演出。达到上限后，您仍可查看已有记录。会员记录演出的场次不限，还可导出完整备份或 CSV 表格清单。</li>
            <li>免费用户和会员均可使用 iCloud 同步。同步范围和备份方式见第 6 节。</li>
            <li>永久会员为一次性购买，不会自动续费。价格以 App Store 购买确认页显示的金额为准。付款和退款由 Apple 按其相关规则处理。</li>
            <li>如您此前购买了月度或年度订阅，在有效期内仍可使用相应会员权益。如已开启自动续订，订阅会按周期续费。您可在系统「设置」中轻点您的姓名，再进入「订阅」管理或取消。<a href="https://support.apple.com/zh-cn/118428" className="underline underline-offset-2">查看 Apple 的取消订阅说明</a>。</li>
            <li>更换设备或重新安装后，您可以使用购买时的 Apple 账户，在会员页选择「恢复购买」。恢复购买只恢复可验证的权益，演出记录需通过同步或备份另行恢复。</li>
          </ul>
        </Section>

        <Section title="4. 用户内容">
          <p>您在应用中创建的内容（演出记录、笔记、照片关联）归您所有。分享卡片或导出文件前，请核对其中的票面信息、座位、同行人和照片等内容。</p>
          <p>关于权限、联网查询和数据管理，请参阅<a href="/yezai/privacy" className="underline underline-offset-2">《隐私政策》</a>。</p>
        </Section>

        <Section title="5. 知识产权">
          <ul className="list-disc space-y-2 pl-5">
            <li>本应用的界面设计、代码、图标等知识产权归开发者所有。</li>
            <li>您不得对本应用进行反编译、逆向工程或未经授权的修改。</li>
          </ul>
        </Section>

        <Section title="6. 同步、备份与免责声明">
          <p>开启 iCloud 同步后，同一 Apple 账户下的设备可同步演出、艺人、歌单、封面等记录。修改或删除也可能同步到其他设备。系统相册里的现场照片和视频不会随这些记录一起同步。</p>
          <p>同步依赖网络、iCloud 可用空间和账户状态。更换设备或删除应用前，请确认同步结果，并为重要资料保留独立副本。会员导出完整备份时可选择包含可访问的照片与视频。CSV 只供查看和整理，无法用于完整恢复。</p>
          <p>本应用按“现状”提供，不对数据完整性或服务可用性作任何明示或暗示的保证。因系统更新、设备故障等不可控因素导致的数据丢失，我们不承担责任。</p>
        </Section>

        <Section title="7. 协议变更">
          <p>我们保留修改本协议的权利。重大变更将在应用内通知。继续使用即视为接受变更后的条款。</p>
        </Section>

        <Section title="8. 适用法律">
          <p>本协议适用中华人民共和国法律。如发生争议，双方应友好协商解决。</p>
        </Section>

        <Section title="9. 联系方式">
          <p>如有疑问，请发邮件至 <a href="mailto:jetkwok827@gmail.com" className="break-all underline underline-offset-2">jetkwok827@gmail.com</a></p>
        </Section>

        <div className="mt-10 border-t border-neutral-200 pt-6">
          <p className="text-[13px] text-[var(--text-secondary)]">© 2026 Yezai. All rights reserved.</p>
        </div>
      </article>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-[20px] font-semibold">{title}</h2>
      <div className="mt-3 space-y-3 text-[15px] leading-7 text-[var(--text-secondary)]">
        {children}
      </div>
    </section>
  );
}
