// redesign-homepage-overseas-market design D-7：使用条款承载页（静态直出，零取数）。
// 与 privacy 同一纪律：只写这份代码能支撑的条款。尤其 MUST NOT 臆造适用法域、争议解决地、
// 赔偿条款或"点击即同意"式包装——没有主体与法域，就没有可执行的管辖约定，写出来是假的。
import { LegalPage, LegalSection, OperatorPendingNotice } from '@/components/legal/legal-page'

export const metadata = { title: 'Terms of Use' }

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use"
      updatedOn="13 December 2026"
      intro="Short terms, because there is little here to govern: no account, no payments, no service level. What is stated below follows from what this deployment actually is."
    >
      <OperatorPendingNotice />

      <LegalSection heading="This is a demonstration, not a service">
        <p>
          The pages are a technical demonstration. The Top 10 ranking is built from a development
          seed, so the numbers and the ordering are invented for testing. Nothing on the site should
          be used to decide what to book, what to buy, or where to go.
        </p>
      </LegalSection>

      <LegalSection heading="Travel and administrative information">
        <p>
          Visa rules, entry requirements, payment options, ticket channels and SIM arrangements change
          often and differ by nationality and point of entry. Any statement you read here or receive
          from a future assistant is general information, not legal or immigration advice, and it can
          be out of date the day it is written. Confirm with the official source &mdash; the relevant
          embassy, consulate, border authority or carrier &mdash; before you act on it, and before you
          buy a ticket.
        </p>
      </LegalSection>

      <LegalSection heading="No warranty, no availability promise">
        <p>
          The pages are provided as they are. There is no uptime commitment, no support commitment,
          and no warranty that the pages or the data they show are accurate, current or fit for your
          trip. Pages may change or disappear without notice.
        </p>
      </LegalSection>

      <LegalSection heading="What is not yet settled">
        <p>
          A governing law, a venue for disputes and a licence for the content have not been decided,
          because there is no published operator to decide them (see the notice above). Rather than
          print a jurisdiction copied from a template, these terms state plainly that no such clause
          is in force yet. Those terms will be added on this page when an operator exists to be bound
          by them.
        </p>
      </LegalSection>

      <LegalSection heading="Continuing to use the pages">
        <p>
          Reading these pages requires no agreement from you, and no agreement is being claimed. If
          these terms are updated, the date at the top of this page changes.
        </p>
      </LegalSection>
    </LegalPage>
  )
}
