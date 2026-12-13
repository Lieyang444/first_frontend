// redesign-homepage-overseas-market design D-7：隐私政策承载页（静态直出，零取数）。
// 正文只描述本仓库已交付的事实，且只说能核对的话：不承诺留存期限、不臆造处理者或法域、
// 不写"我们不会……"这种无法从代码外证实的绝对句。缺的信息写"尚未提供"，见 OperatorPendingNotice。
import { LegalPage, LegalSection, OperatorPendingNotice } from '@/components/legal/legal-page'

export const metadata = { title: 'Privacy Policy' }

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updatedOn="13 December 2026"
      intro="This page describes what the pages currently deployed here actually do with your data. It is written against this codebase, so where a fact is not in this codebase it says so instead of guessing."
    >
      <OperatorPendingNotice />

      <LegalSection heading="What is deployed here">
        <p>
          The public pages are the homepage, a component demo at <code>/demo</code>, and these three
          notices. The homepage renders a fixed introduction, a &ldquo;how it works&rdquo; list and a
          Top 10 spot ranking; <code>/demo</code> calls one example endpoint to show that the
          front end and back end are wired together.
        </p>
        <p>
          None of these pages asks you to sign up, log in, or type anything about yourself. There is
          no account, no form and no upload in what is deployed today.
        </p>
      </LegalSection>

      <LegalSection heading="Cookies and third-party scripts">
        <p>
          The delivered pages set no first-party cookies and load no advertising, analytics or social
          widget scripts. You can check this claim in the page source of any page on this site.
        </p>
        <p>
          Remote images are not enabled by default: the image loader only accepts hosts explicitly
          listed in the deployment&rsquo;s <code>NEXT_IMAGE_HOSTS</code> setting, and with no such list
          configured no remote host is allowed at all.
        </p>
      </LegalSection>

      <LegalSection heading="What the server still sees">
        <p>
          Loading any page sends your browser&rsquo;s ordinary request to the server: the address you
          requested, your IP address, your browser&rsquo;s user agent string and a timestamp. Whether
          that is written to an access log, and for how long it is kept, is decided by whoever hosts
          this deployment and by the web server in front of it &mdash; not by these pages. We cannot
          confirm from here whether logging is switched on for this particular instance, so we do not
          claim that it is not.
        </p>
      </LegalSection>

      <LegalSection heading="The AI assistant is not live yet">
        <p>
          The homepage links to an assistant route that is turned off by a feature flag and is not
          part of this deployment. Once a real assistant is switched on, whatever you type into it
          will leave your browser and be processed by a model provider. Before that happens this page
          must be updated to name the provider, state what is retained and for how long, and state
          whether the content is used for training. Until those facts are written here, treat the
          assistant as not yet covered by any privacy commitment.
        </p>
      </LegalSection>

      <LegalSection heading="The ranking is not real traffic">
        <p>
          View counts and the ordering in the Top 10 come from a local development seed in this
          repository, not from real travellers and not from real search volume. No personal data is
          involved in them, and they are not evidence of popularity.
        </p>
      </LegalSection>
    </LegalPage>
  )
}
