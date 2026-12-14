import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "也在场 - 隐私政策",
  description: "也在场 App 隐私政策",
};

export default function PrivacyPage() {
  return (
    <main lang="zh-Hans" className="min-h-screen bg-[var(--page-bg)] px-6 py-12">
      <article className="mx-auto max-w-[640px] font-[var(--font-sans)] text-[var(--text-primary)]">
        <h1 className="text-[28px] font-bold leading-tight">隐私政策</h1>
        <p className="mt-2 text-[13px] text-[var(--text-secondary)]">
          首次生效于 2026 年 5 月 26 日 &nbsp;|&nbsp; 更新于 2026 年 12 月 14 日
        </p>

        <p className="mt-8 text-[15px] leading-relaxed text-[var(--text-secondary)]">
          「也在场」由独立开发者运营。您可以离线手动记录演出。本政策说明应用在什么情况下访问设备数据、发起网络请求，以及您如何管理自己的资料。
        </p>

        <Section title="1. 默认保存在本机的信息">
          <p>您无需注册应用账户即可手动记录演出。您填写的演出、艺人、日期、场地、座位、票价、同行人、评分、笔记和歌单，以及个人资料，默认保存在本机，用于展示时间轴、整理相册和生成统计。</p>
          <p>应用通常通过系统相册中的资源标识关联现场照片和视频。您设为演出封面或头像的图片会另行保存，您选择导出的备份也可能包含媒体文件。</p>
        </Section>

        <Section title="2. 设备权限与用途">
          <ul className="list-disc space-y-2 pl-5">
            <li><strong>照片。</strong>您可以选择图片作为封面、头像或票根截图，关联现场媒体，或按演出日期查找候选照片。选择有限访问时，扫描范围限于获准访问的内容。保存年度回顾图片或从备份恢复媒体时，应用需要向相册写入相应内容。</li>
            <li><strong>相机。</strong>您选择拍摄纸质票根时，应用使用相机获取票面图像，以便在设备上识别文字。</li>
            <li><strong>麦克风和语音识别。</strong>选择语音录入时，应用使用麦克风采集声音，在支持的设备上将语音转为文字，供您核对和匹配演出。本机转写不可用时，您仍可以手动输入。</li>
            <li><strong>Apple Music。</strong>用于查找歌单中的歌曲和艺人图片。</li>
            <li><strong>设备运动。</strong>应用使用设备的倾斜信息，让演出海报和统计页艺人头像随设备倾斜产生动效。</li>
          </ul>
          <p>您可以拒绝授权，也可以在系统「设置」中调整已授予的权限。拒绝后，相应功能可能无法使用，您仍可手动记录和查看演出。</p>
        </Section>

        <Section title="3. iCloud 同步与文件备份">
          <p>免费用户和会员均可在「我的」中选择开启 iCloud 同步。开启后，应用通过 Apple 的 iCloud 私有数据库，在使用同一 Apple 账户的设备之间同步演出、艺人、歌单、票价、同行人、座位、笔记、封面和自定义艺人头像等信息。现场照片、视频和它们在本机相册中的资源标识不随演出记录同步。</p>
          <p>更改和删除也可能同步到其他设备。关闭同步会停止本机后续同步，已经同步到 iCloud 或其他设备的副本不会因此自动删除。</p>
          <p>会员可将完整备份或 CSV 清单导出到自己选择的位置。完整备份可选择包含获准访问的照片和视频。导出文件可能包含个人信息，请妥善保管，并在分享前核对内容。</p>
        </Section>

        <Section title="4. 哪些操作会联网">
          <ul className="list-disc space-y-2 pl-5">
            <li><strong>搜索场次。</strong>应用优先查找本地演出库。输入至少两个字符后，如果本地没有结果，应用会自动尝试向猫眼和秀动发送搜索关键词，查询公开场次。您也可以主动选择联网搜索。请避免在搜索栏输入手机号、订单号等私人信息。</li>
            <li><strong>票根识别与链接导入。</strong>拍摄的票根和选择的截图在设备上识别文字。为了补全场次，应用可能访问票面识别出的公开演出链接，或用演出名、艺人名等关键词向秀动查询。导入链接时，应用会请求链接指向的网页。请使用公开演出链接，避免粘贴含有个人订单信息的链接。</li>
            <li><strong>艺人、歌曲与海报。</strong>保存或查看演出、整理艺人资料和搜索歌曲时，应用可能使用艺人名、歌曲名或公开资料标识向 Apple Music、Wikidata 等服务查询，并从图片来源网站加载图片。使用必应搜索海报时，搜索词会发送给必应。</li>
            <li><strong>演出库更新。</strong>应用启动或回到前台时可能向本站查询公开演出库的版本，并在有新版本时下载。该请求无需上传您的个人演出记录。</li>
          </ul>
          <p>提供这些服务的网站可能收到请求所需的 IP 地址、请求时间和上述查询内容，并按各自的隐私政策处理。应用未集成第三方广告、行为追踪或统计分析 SDK。</p>
        </Section>

        <Section title="5. 购买与恢复">
          <p>Apple 处理 App Store 付款。应用使用 StoreKit 在设备上验证购买结果，判断永久会员、原有订阅等权益是否有效，并在您选择「恢复购买」时重新核对。开发者不会通过本应用获取您的银行卡号或 Apple 账户密码。</p>
        </Section>

        <Section title="6. 保存、删除与管理">
          <p>您可以在应用内查看、修改或删除演出记录，或解除照片与演出的关联。解除关联不会删除系统相册中的原始文件。若要将删除同步到其他设备，请在开启 iCloud 同步时完成删除并确认同步结果。</p>
          <p>本机记录会保留到您删除相应记录或删除应用及其本地数据。删除应用不会一并删除您保存的备份、已分享的文件或 iCloud 中的副本，请在相应的存储位置另行管理。需要协助时，可通过下方邮箱联系开发者。</p>
        </Section>

        <Section title="7. 儿童隐私">
          <p>本应用不面向 13 岁以下儿童，不会有意收集儿童的个人信息。</p>
        </Section>

        <Section title="8. 政策变更">
          <p>如本政策有重大变更，我们将在应用内通知您。继续使用即视为接受变更后的政策。关于免费额度和会员权益，请参阅<a href="/yezai/terms" className="underline underline-offset-2">《用户服务协议》</a>。</p>
        </Section>

        <Section title="9. 联系我们">
          <p>如有隐私方面的问题，请发邮件至 <a href="mailto:jetkwok827@gmail.com" className="break-all underline underline-offset-2">jetkwok827@gmail.com</a></p>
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
