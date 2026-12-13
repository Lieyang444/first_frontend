// redesign-homepage-overseas-market design D-7：联系页承载页（静态直出，零取数）。
// 纪律：没有核实的邮箱就不印邮箱。这一页只给两类真信息——本仓库确实公开的唯一渠道（页脚
// 指向的源码仓库，href 取 FOOTER_SOCIAL 单源，不在此手抄），以及由官方发布、与我们无关的紧急电话。
import { LegalPage, LegalSection, OperatorPendingNotice } from '@/components/legal/legal-page'
import { FOOTER_SOCIAL } from '@/content/nav.config'

export const metadata = { title: 'Contact' }

const REPO = FOOTER_SOCIAL.find((item) => item.id === 'github')

export default function ContactPage() {
  return (
    <LegalPage
      title="Contact"
      updatedOn="13 December 2026"
      intro="What to use when something here is wrong, and what to use when something in your trip is wrong. They are not the same channel."
    >
      <OperatorPendingNotice />

      <LegalSection heading="There is no monitored inbox yet">
        <p>
          No email address, phone number or contact form is published on this page, because none has
          been set up. Printing an address that nobody reads would be worse than publishing none: it
          invites messages that go nowhere.
        </p>
      </LegalSection>

      <LegalSection heading="The one public channel">
        <p>
          This project&rsquo;s source repository is linked in the footer of every page. Opening an
          issue there is the only way to reach the people building it. It is a code repository, not a
          support desk &mdash; nobody is on call and no response time is promised.
        </p>
        {REPO ? (
          <p>
            <a
              href={REPO.href}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex min-h-8 items-center font-medium text-foreground underline underline-offset-2"
            >
              {REPO.label} repository
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        ) : null}
        <p>
          If the report is about a page, include the address of that page, what you expected and what
          you saw instead. A screenshot of the ranking or the homepage is usually enough.
        </p>
      </LegalSection>

      <LegalSection heading="If you are in China and something is wrong right now">
        <p>
          Do not look for help on this site. In mainland China the published emergency numbers are
          <code className="mx-1">110</code> for police,
          <code className="mx-1">119</code> for fire and
          <code className="mx-1">120</code> for an ambulance; those are run by the authorities and
          have nothing to do with this project. The single European emergency number
          <code className="mx-1">112</code> does not connect there.
        </p>
        <p>
          For anything short of an emergency &mdash; a stolen passport, a refused boarding group, a
          card that will not clear &mdash; your own embassy or consulate and your bank or carrier are
          the channels with actual authority to help you.
        </p>
      </LegalSection>

      <LegalSection heading="The assistant is not a support channel">
        <p>
          The assistant route linked from the homepage is switched off in this deployment. Even when
          it is on, an answer from it is not a commitment from anyone and cannot be escalated. Use
          the repository for problems with the software, and the official channels above for problems
          with your trip.
        </p>
      </LegalSection>
    </LegalPage>
  )
}
