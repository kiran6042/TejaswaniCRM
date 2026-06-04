# Zoho CRM Feature Audit for a Small CRM App

Source reviewed: Zoho CRM organization page opened in Chrome at `crm.zoho.in`.

Privacy note: this document describes UI patterns, modules, fields, and workflows only. Observed customer/contact values are intentionally omitted.

## Product Goal

Build a compact CRM inspired by Zoho CRM: a working operational app, not a marketing site. The first screen should be the CRM workspace with navigation, search, summary widgets, record lists, filters, and create/edit flows.

## Working Approach

Current Zoho access is sufficient to begin implementation. The audit now covers the core modules, list views, available detail views, related lists, visible actions, fields, and a practical MVP data model.

Recommended workflow:

- Build the small CRM from this document first.
- Compare against Zoho screen-by-screen while refining the implementation.
- Revisit Zoho only when a feature needs exact behavior, layout, or workflow confirmation.
- Keep this Markdown file updated as the implementation source of truth and progress tracker.

Ask the user before accessing Zoho CRM again. Good reasons to request Zoho access:

- Confirm exact create/edit form layout for a module.
- Confirm lead conversion behavior.
- Confirm filter/custom view builder behavior.
- Confirm import wizard steps.
- Confirm email composer behavior.
- Confirm action menu behavior before implementing a risky or ambiguous action.
- Confirm pixel-level layout differences if the implemented UI feels off.

## Global Shell

- Left/top navigation with product name and primary sections: Home, Reports, Modules.
- Module navigation: Leads, Contacts, Accounts, Deals, Tasks, Meetings, Calls, Feeds, Campaigns, Documents, Visits, Projects.
- Persistent global search: `Search records`.
- Collapsible menu action: `Hide Menu`.
- App launcher/utility area appears on some screens with shortcuts such as announcements, mail, sticky notes, activity reminders, recent items, accessibility, and help.
- Common confirmation dialogs:
  - Leave-page warning with `Leave Page` / `Stay on Page`.
  - Delete confirmation with `Delete` / `Cancel`.
  - Save/dismiss/OK actions for modals and notifications.
- Help and feedback affordances are visible in the lower/help area.

## Home Dashboard

Observed features:

- Personalized welcome message and user-specific home dashboard.
- Summary widget area, including an `Amount by Stage` chart/card.
- List widget showing leads with configurable columns.
- Table pagination and record count.
- Sorting entry point.

Small-app version:

- Dashboard header with user greeting.
- KPI cards: open leads, open deals, upcoming tasks, calls due.
- Pipeline chart by deal stage.
- Recent leads or recently touched records table.
- Today panel for tasks, meetings, and calls.

## Shared List View Pattern

Most data modules use the same list-view structure:

- Custom view dropdown, for example `All Leads`, `All Contacts`, `All Accounts`.
- Custom view actions:
  - Show custom views as dropdown.
  - New custom view.
  - Manage custom view.
  - Refresh custom view.
- Filter panel grouped by:
  - System defined filters.
  - Filter by fields.
  - Filter by related modules.
- Sort action.
- Create action, for example `Create Lead`.
- More/actions menu with bulk features.
- Table with module-specific columns.
- View settings.
- Pagination with previous/next controls.
- Total record count and empty-state messages.

Small-app version:

- Implement one reusable list page component.
- Support saved views, quick filters, column selection, sorting, pagination, and bulk select.
- Keep list screens dense and work-focused. Avoid large decorative cards inside the table workspace.

## Bulk and Import Actions

Observed action menus include:

- Import records, for example `Import Leads`, `Import Contacts`, `Import Accounts`, `Import Calls`, `Import Campaigns`.
- Mass delete.
- Mass update.
- Mass email for people-oriented modules.
- Approval flows for leads and contacts.
- Edit action from row/detail context.

Small-app version:

- MVP: CSV import, bulk delete, bulk owner/status update.
- Later: mass email, approval queue, duplicate merge.

## Leads

Purpose: capture prospects before conversion.

Observed list columns:

- Lead Name
- Company
- Email
- Phone
- Lead Source
- Lead Owner

Observed filters/fields:

- Annual Revenue, City, Company, Country, Email, Fax, First Name, Industry, Last Name, Lead Owner, Lead Source, Lead Status, Mobile, Number of Employees, Phone, Rating, Salutation, Secondary Email, State, Street, Title, Website, Zip Code.
- Conversion-related fields: Converted Account, Converted Contact, Converted Deal, Lead Conversion Time.
- Activity and related-module filters: Calls, Campaigns, Meetings, Notes, Tasks.

Recommended lead features:

- Create/edit lead form.
- Convert lead into Contact, Account, and optional Deal.
- Lead status pipeline.
- Lead source tracking.
- Owner assignment.
- Notes and activity timeline.

## Contacts

Purpose: people associated with accounts, deals, tasks, calls, and meetings.

Observed list columns:

- Contact Name
- Account Name
- Email
- Phone
- Contact Owner

Observed filters/fields:

- Account Name, Assistant, Assistant Phone, Contact Name, Contact Owner, Date of Birth, Department, Email, Fax, First Name, Home Phone, Last Name, Lead Source, Mailing Address fields, Mobile, Other Address fields, Other Phone, Phone, Reporting To, Salutation, Secondary Email, Skype ID, Title, Twitter.
- Related modules: Calls, Contacts reporting hierarchy, Contact Roles, Deals, converted Leads, Meetings, Notes, Tasks.

Recommended contact features:

- Contact profile page with basic info, account relation, open deals, tasks, calls, meetings, notes.
- Reporting-to relationship.
- Email/phone quick actions.
- Contact roles on deals.

## Accounts

Purpose: companies/organizations.

Observed list columns:

- Account Name
- Phone
- Website
- Account Owner

Observed filters/fields:

- Account Name, Account Number, Account Owner, Account Site, Account Type, Annual Revenue, Billing Address, Shipping Address, Employees, Fax, Industry, Ownership, Parent Account, Phone, Rating, SIC Code, Ticker Symbol, Website.
- Related modules: member accounts, contacts, deals, emails, converted leads.

Recommended account features:

- Company profile with contacts, deals, notes, emails, and child accounts.
- Billing/shipping addresses.
- Parent/child account hierarchy.
- Industry and account type filters.

## Deals

Purpose: sales opportunities.

Observed behavior:

- Deals module opens as a kanban-style view.
- The Zoho internal module path uses `Potentials`.
- Deal view did not fully finish loading during inspection, but navigation and module presence were confirmed.

Recommended deal features:

- Kanban pipeline grouped by stage.
- List view alternative.
- Deal fields: Deal Name, Account, Contact, Amount, Stage, Closing Date, Probability, Owner, Source, Description.
- Drag-and-drop stage movement.
- Pipeline totals by stage.
- Activity timeline and related tasks/calls/meetings.

## Tasks

Purpose: follow-up work items.

Observed behavior:

- Tasks module opens as a kanban-style view.
- Page was slow to fully render during inspection.

Recommended task features:

- Task list and kanban by status.
- Subject, due date, priority, status, owner, related record, reminder.
- Filters for today, overdue, upcoming, completed, owner.
- Quick complete action.

## Meetings

Purpose: scheduled events linked to CRM records.

Observed behavior:

- Meetings module is present in navigation.
- Page shell loaded but content was slow during inspection.

Recommended meeting features:

- Calendar/list views.
- Title, start/end time, participants, host, location or online link, related record.
- Upcoming/past filters.
- Reminders and invitees.

## Calls

Purpose: logged or scheduled phone calls.

Observed list columns:

- Subject
- Call Type
- Call Start Time
- Call Duration
- Related To
- Contact Name
- Call Owner

Observed filters/fields:

- Call Agenda, Call Duration, Call Owner, Call Purpose, Call Result, Call Start Time, Call Type, Caller ID, Contact Name, Dialled Number, Outgoing Call Status, Related To, Scheduled in CRM, Subject.
- Related module: Notes.

Recommended call features:

- Log call form.
- Schedule call form.
- Call status/result.
- Link to contact/account/deal/lead.
- Duration and notes.

## Feeds

Purpose: internal CRM activity feed and collaboration.

Observed features:

- Feed page with `All Feeds`.
- Feeds preference.
- Post composer placeholder: `Have something to share? Start writing!`
- Empty-state message for no feed notifications.

Recommended feed features:

- Internal posts/comments.
- Automatic activity posts for record creation, stage changes, task completion.
- Mention users.
- Feed preferences.

## Campaigns

Purpose: marketing campaign tracking.

Observed list columns:

- Campaign Name
- Type
- Status
- Start Date
- End Date
- Campaign Owner

Observed filters/fields:

- Actual Cost, Budgeted Cost, Campaign Name, Campaign Owner, End Date, Expected Response, Expected Revenue, Numbers Sent, Parent Campaign, Start Date, Status, Type.
- Related modules: Calls, child campaigns, deals, meetings, notes, tasks.

Recommended campaign features:

- Campaign list and create form.
- Budget vs actual cost.
- Campaign status and date range.
- Expected response/revenue.
- Related leads, contacts, deals, tasks, calls, notes.

## Documents

Purpose: document/search area.

Observed features:

- Documents module is present.
- Zia Search concepts were visible: Search by Application, Search by Contact, Fine-Grained Filters, Quick Actions, Chrome Extension.
- Search across apps placeholder appeared.

Recommended small-app version:

- Document attachment area on records.
- Global document search.
- Filters by owner, module, date, file type.
- Attach files to leads, contacts, accounts, deals.

## Visits

Purpose: website visitor tracking, powered by Zoho SalesIQ.

Observed features:

- Visitor tracking onboarding.
- Message about identifying prospects on website, engaging in real time, and converting visitors to leads.
- `Get Started` action.

Recommended small-app version:

- For MVP, include an optional placeholder page for website visits.
- Later: visitor session list, source page, chat status, lead conversion.

## Projects

Purpose: bridge sales and project delivery.

Observed features:

- Integration onboarding for Zoho Projects.
- Sections: Connect, Track, Deliver.
- `Get Started` action.
- `Don't show this tab again` option.

Recommended small-app version:

- Optional project module after a deal is won.
- Project fields: name, account, owner, status, start date, due date.
- Task/milestone tracking linked to account/deal.

## Reports

Purpose: analytics and saved reports.

Observed behavior:

- Reports module exists in the primary navigation.
- Page shell loaded but detailed report content did not fully render during inspection.

Recommended report features:

- Sales pipeline report.
- Leads by source/status.
- Activities by owner.
- Campaign performance.
- Account/deal summary.
- Simple chart builder can come later; MVP can use fixed reports.

## Forecasts

Purpose: track quota, weighted pipeline, and sales commitments across owners and periods.

Recommended forecast features:

- Forecast module in navigation.
- Period selector for current quarter, next quarter, and current month.
- Owner-level target management.
- Forecast rollups for target, weighted forecast, commit, best case, and pipeline.
- Deal-level forecast category: Pipeline, Best Case, Commit, Omitted.
- Rollup tables by stage and owner.

## Workflow Automations

Purpose: automate routine follow-up, notifications, approvals, and escalations from CRM record changes.

Recommended workflow features:

- Automation module in navigation.
- Workflow rules with module, trigger, condition, action, and active state.
- Rule builder for common Leads, Deals, and Cases automation patterns.
- Matching-record preview before saving a rule.
- Manual run action for testing a rule.
- Execution log showing rule, record, result, and time.

## Blueprints

Purpose: guide records through controlled sales, lead, and support processes with explicit stages and allowed transitions.

Recommended blueprint features:

- Blueprint module in navigation.
- Process library for Deals, Leads, and Cases.
- Visual stage map for the selected process.
- Transition checklist showing required review items.
- Records currently governed by the selected blueprint.
- Guided transition button that advances a record to the next stage.
- Transition history with record, from/to state, user, and time.

## Scoring and Assignment

Purpose: prioritize leads and route them to the right owner using scoring and assignment rules.

Recommended scoring and assignment features:

- Scoring module in navigation.
- Lead scoring rules with field, operator, score, and active state.
- Lead score list with hot/warm/cold grading.
- Assignment rules with condition, target owner, and active state.
- Manual assignment action for a scored lead.
- Assignment log showing lead, rule, owner, and time.

## Territories

Purpose: segment accounts and pipeline by region, business rule, and owner responsibility.

Recommended territory features:

- Territory module in navigation.
- Territory rules with name, region, owner, matching condition, target, and active state.
- Territory cards with matched accounts, target, and pipeline rollup.
- Territory editor for creating and updating rules.
- Account list showing matched territory, open deals, and pipeline.
- Manual account territory reassignment with assignment history.

## Data Quality

Purpose: help users keep CRM records clean, deduplicated, complete, and consistently formatted.

Recommended data quality features:

- Data Quality module in navigation.
- Duplicate candidate groups for Leads, Contacts, and Accounts.
- Missing-field checks for common required CRM fields.
- Standardization suggestions for casing and website formatting.
- Merge/resolve action for duplicate groups.
- Ignore action for known/accepted quality issues.
- Quality log showing module, subject, action, and time.

## Audit Logs

Purpose: give administrators a compliance view of user actions, security-sensitive events, and CRM data changes.

Recommended audit log features:

- Audit Logs module in navigation.
- Event timeline with module, action, actor, record, time, risk, and detail.
- Filters by module, action, and risk level.
- High/medium/low risk indicators.
- Review notes and reviewed-state tracking.
- Export preparation history for filtered audit events.
- Review summary showing security events, data changes, and coverage.

## Client Portal

Purpose: manage customer-facing access to cases, invoices, documents, and portal activity.

Recommended client portal features:

- Client Portal module in navigation.
- Portal contact list with account, email, access areas, status, and last login.
- Invite action and portal access status controls.
- Customer-visible case list filtered by account.
- Shared invoice and document summary.
- Portal activity log for invitations, logins, and viewed records.

## Record Detail Pattern

The available records in the inspected CRM allowed detail-view checks for Leads, Contacts, Accounts, and Deals. Other modules either had no visible records or loaded as onboarding/empty states, so their detail views are specified by applying the same Zoho pattern to their module-specific fields.

- Header with record name and owner.
- Back action to return to the previous list/detail context.
- Primary actions in the header such as `Send Email`, `Convert` for leads, and `Edit`.
- `More Options` menu for secondary record actions.
- Related lists: notes, tasks, calls, meetings, emails, documents.
- Timeline/activity history.
- Field sections for module data.
- Business-card summary area with the most important fields.
- `Overview` and `Timeline` tabs.
- `Hide Details` / show details behavior for collapsing the full field section.
- Record detail page view selector, observed as `Standard View`.
- Scroll-to-top control on long detail pages.

Recommended MVP:

- Detail view for Leads, Contacts, Accounts, Deals.
- Related activity timeline.
- Inline note creation.
- Quick task/call/meeting creation from the record.

## Detail View: Leads

Observed detail sections:

- Header: avatar/initial, lead name, company, `Send Email`, `Convert`, `Edit`, `More Options`.
- Related list navigation: Notes, Attachments, Open Activities, Closed Activities, Emails, Invited Meetings, Campaigns, Social.
- Business-card summary: Lead Owner, Email, Phone, Mobile, Lead Status.
- Full details:
  - Lead Information: Lead Owner, Title, Phone, Mobile, Lead Source, Industry, Annual Revenue, Email Opt Out, Modified By, Company, Lead Name, Email, Fax, Website, Lead Status, Number of Employees, Rating, Created By, Skype ID, Secondary Email, Twitter.
  - Address Information: Street, State, Country, City, Zip Code, with `Locate Map`.
  - Description Information: Description.
- Related-list actions:
  - Notes: add a note, sort recent/last.
  - Attachments: `Attach`.
  - Open Activities: `Add New`.
  - Emails: `Compose Email`, tabs for Mails, Drafts, Scheduled.
  - Campaigns: `Add Campaigns`.
  - Social: Associate Twitter, Associate Facebook.

Recommended behavior:

- `Convert` should open a conversion flow that can create or link Contact, Account, and Deal records.
- `Send Email` should open a composer tied to the lead.
- `Edit` should open the lead form with current values.
- Social association can be deferred or represented as placeholders.

## Detail View: Contacts

Observed detail sections:

- Header: contact name, associated account, `Send Email`, `Edit`, `More Options`.
- Related list navigation: Notes, Attachments, Deals, Open Activities, Closed Activities, Invited Meetings, Emails, Campaigns, Social, Reporting Contacts.
- Business-card summary: Contact Owner, Email, Phone, Mobile, Department.
- Deal summary card/list in the overview when a deal is linked.
- Full details:
  - Contact Information: Contact Owner, Account Name, Email, Phone, Other Phone, Mobile, Assistant, Created By, Modified By, Lead Source, Contact Name, Title, Department, Home Phone, Fax, Date of Birth, Assistant Phone, Email Opt Out, Skype ID, Secondary Email, Twitter, Reporting To.
  - Address Information: Mailing Address and Other Address fields, with `Locate Map`.
  - Description Information.
- Related-list actions:
  - Deals: `New Deal`.
  - Open Activities: `Add New`.
  - Emails: `Compose Email`, Mails, Drafts, Scheduled.
  - Campaigns: `Add Campaigns`.
  - Reporting Contacts: `New`.
  - Social: Associate Twitter, Associate Facebook.

Recommended behavior:

- Contact detail should show all related deals and activities without leaving the page.
- `New Deal` from contact should prefill the contact and account.
- Reporting contacts should support a simple hierarchy.

## Detail View: Accounts

Observed detail sections:

- Header: account name, `Send Email`, `Edit`, `More Options`.
- Related list navigation: Notes, Attachments, Deals, Contacts, Open Activities, Emails, Closed Activities, Member Accounts, Social.
- Business-card summary: Account Owner, Industry, Employees, Annual Revenue, Phone.
- Overview shows related deals and contacts.
- Full details:
  - Account Information: Account Owner, Account Name, Account Site, Parent Account, Account Number, Account Type, Industry, Annual Revenue, Created By, Rating, Phone, Fax, Website, Ticker Symbol, Ownership, Employees, SIC Code, Modified By.
  - Address Information: Billing and Shipping address fields, with `Locate Map`.
  - Description Information.
- Related-list actions:
  - Deals: `Assign`, `New Deal`, `Edit`, row edit, row unassign/delete-style action.
  - Contacts: `Hierarchy View`, `Assign`, `New`, `Edit`.
  - Open Activities: `Add New`.
  - Emails: `Compose Email`, Mails, Drafts, Scheduled, clear/delete controls for selected emails.
  - Member Accounts: `New`.
  - Social: Associate Twitter, Associate Facebook.

Recommended behavior:

- Account detail should act as the company hub.
- Related lists should support create new, assign existing, edit related row, and unassign.
- Parent/member accounts should support company hierarchy.

## Detail View: Deals

Observed detail sections:

- Header: deal name and amount, `Send Email`, `Edit`, `More Options`.
- Related list navigation: Notes, Attachments, Stage History, Competitors, Open Activities, Closed Activities, Contact Roles, Emails.
- Sales Summary:
  - Lead Conversion Time.
  - Sales Cycle Duration.
  - Overall Sales Duration.
  - Start date and closing date.
- Stage path:
  - Qualification.
  - Needs Analysis.
  - Value Proposition.
  - Identify Decision Makers.
  - Proposal/Price Quote.
  - Negotiation/Review.
  - Closed Won.
  - Closed Lost.
  - Closed-Lost to Competition.
- Business-card summary: Deal Owner, Stage, Probability, Expected Revenue, Closing Date.
- Contact-person card linking contact and account.
- Full details:
  - Deal Information: Deal Owner, Deal Name, Account Name, Type, Next Step, Lead Source, Contact Name, Modified By, Amount, Closing Date, Stage, Probability, Expected Revenue, Campaign Source, Created By.
  - Description Information.
- Related-list actions:
  - Attachments: `Attach`.
  - Stage History: read-only history table showing stage, amount, probability, expected revenue, closing date, stage duration, modified time.
  - Competitors: `New`.
  - Open Activities: `Add New`.
  - Contact Roles: `Add Contacts Roles`, `Edit All`, row unassign.
  - Emails: `Compose Email`, Mails, Drafts, Scheduled.

Recommended behavior:

- Deal detail should include both list-style fields and a visual stage path.
- Updating stage should update probability, expected revenue, and stage history.
- Contact roles should allow multiple contacts with role names.

## Detail View: Tasks

No task record detail was available in the inspected account. Recommended Zoho-like detail:

- Header: task subject, status, owner, `Edit`, `More Options`.
- Business-card summary: Due Date, Priority, Status, Related To, Owner.
- Details: Subject, Due Date, Status, Priority, Task Owner, Reminder, Description, Related record.
- Related context: parent lead/contact/account/deal, notes, closed activity history.
- Actions: mark complete/reopen, edit, clone, delete, add note.

## Detail View: Meetings

No meeting record detail was available in the inspected account. Recommended Zoho-like detail:

- Header: meeting title, date/time, host, `Edit`, `More Options`.
- Business-card summary: Start Time, End Time, Location/Online Link, Related To, Host.
- Details: Participants/invitees, reminder, agenda/description.
- Related lists: invitees, notes, attachments, linked CRM record.
- Actions: reschedule, cancel, edit, clone, delete, send/update invites.

## Detail View: Calls

No call record detail was available, but the list view exposed call fields. Recommended Zoho-like detail:

- Header: call subject, call type, owner, `Edit`, `More Options`.
- Business-card summary: Call Start Time, Duration, Related To, Contact Name, Call Result.
- Details: Call Agenda, Call Purpose, Caller ID, Dialled Number, Outgoing Call Status, Scheduled in CRM.
- Related lists: notes and linked CRM record.
- Actions: log call, schedule follow-up call, create follow-up task, edit, clone, delete.

## Detail View: Campaigns

No campaign record detail was available. Recommended Zoho-like detail:

- Header: campaign name, status, owner, `Edit`, `More Options`.
- Business-card summary: Type, Status, Start Date, End Date, Budgeted Cost, Actual Cost.
- Details: Expected Response, Expected Revenue, Numbers Sent, Parent Campaign.
- Related lists: Leads/Contacts, Deals, Tasks, Calls, Meetings, Notes, Child Campaigns.
- Actions: add members, create related task/call/meeting, edit, clone, delete.

## Detail View: Documents, Visits, Projects, Reports, Feeds

- Documents: should show uploaded files, attachment metadata, preview/download actions, and linked records.
- Visits: should show visitor sessions, source page, visitor identity if known, chat/engagement state, and lead-conversion action.
- Projects: should show project summary, account/deal link, milestones, tasks, status, owner, and due dates.
- Reports: should show report details, chart/table output, filters, export/schedule actions.
- Feeds: should show individual post detail, comments, mentions, related record links, and notification state.

## UI Action Reference

This section explains the visible actions observed in Zoho CRM and how a small CRM app should treat them.

Navigation and shell actions:

- `Home`: opens the dashboard.
- `Reports`: opens analytics and saved reports.
- `Modules`: exposes or focuses the module navigation area.
- Module names such as Leads, Contacts, Accounts, Deals: open that module's primary list/kanban screen.
- `Hide Menu`: collapses the navigation menu to give more workspace width.
- `Search records`: opens global search across modules.
- `Signals`: notification-style area for customer interactions or CRM alerts.
- `Calendar`: opens the calendar/activity schedule.
- `Marketplace`: opens integrations/extensions.
- `Setup`: opens admin configuration.
- `Profile`: opens user/account profile options.
- `Applications menu`: opens Zoho app switcher-style navigation.
- `Announcements`, `Mail`, `Sticky Notes`, `Activity Reminders`, `Recent Items`, `Accessibility`, `Help`: utility shortcuts.

List and custom-view actions:

- Custom view name such as `All Leads`: selects a saved list view.
- `More Custom View`: shows additional saved views.
- `Show custom views as Dropdown`: changes how saved views are displayed.
- `New Custom View`: starts a saved-view builder.
- `Manage Custom View`: opens management for saved views.
- `Filter`: shows/hides advanced filters.
- System defined filters: prebuilt filter groups such as activity state, campaign relation, email status, touched/untouched records.
- Filter by fields: lets users choose a field and condition.
- Filter by related modules: filters records by presence or state of related calls, meetings, notes, tasks, campaigns, etc.
- `Sort`: opens sort options for the current list.
- `Refresh Custom View`: reloads the current view.
- `View Settings`: opens column/view customization.
- `Column options`: opens per-column sort, resize, hide, or field options.
- `Previous` / `Next`: list pagination.
- Row link: opens that record's detail page.
- Row email link: starts email interaction or mailto-style action for that address.
- Row `More options`: opens row-level actions such as edit/delete depending on module.

Record creation and import actions:

- `Create Lead`, `Create Contact`, `Create Account`, `Create Call`, `Create Campaign`: opens a create form for the module.
- `New Deal`, `New`, `Add New`: creates a related record from the current detail page, usually prefilled with the parent record.
- `Import Leads`, `Import Contacts`, `Import Accounts`, `Import Calls`, `Import Campaigns`: starts CSV/spreadsheet import.
- `Attach`: opens file attachment upload for the current record.
- `Compose Email`: opens email composer connected to the current record.
- `Add Campaigns`: links a lead/contact to campaigns.
- `Add Contacts Roles`: links contacts to a deal with role metadata.
- `Assign`: links existing related records.
- `Unassign`: removes a relationship without necessarily deleting the child record.

Bulk/list action menu:

- `Actions`: opens actions that apply to selected list rows.
- `Mass Delete`: deletes selected records after confirmation.
- `Mass Update`: updates selected records with the same field value.
- `Mass Email`: sends email to selected people records.
- `Approve Leads` / `Approve Contacts`: opens approval flow for records pending approval.
- `More`: opens module-level secondary actions, commonly import and other module tools.

Record-detail header actions:

- `Back`: returns to the previous page.
- `Send Email`: opens an email composer for the current lead/contact/account/deal context.
- `Convert`: lead-only action that converts a lead into account/contact/deal records.
- `Edit`: opens the edit form for the current record.
- `More Options`: opens secondary detail actions.
- `Run Macro`: runs a saved automation/macro against the current record.

Detail `More Options` actions observed:

- `Clone`: creates a new record using the current record as a template.
- `Delete`: deletes the current record after confirmation.
- `Print Preview`: opens a printable record view.
- `Find and Merge Duplicates`: searches for duplicate records and starts a merge flow.
- `Customize Business Card`: changes which fields appear in the top summary card.
- `Organize [Module] Details`: changes section/field layout on the detail page.
- `View Followers`: shows users following the record.

Related-list actions:

- `Notes` / `Add`: creates a note on the record.
- `Recent Last`: sorts notes by recency.
- `Attachments` / `Attach`: adds files.
- `Open Activities` / `Add New`: creates an upcoming task, call, or meeting.
- `Closed Activities`: shows completed tasks/calls/meetings.
- `Emails`, `Mails`, `Drafts`, `Scheduled`: switches email sub-tabs.
- `Clear`: clears current selection or filters in the email related list.
- `Delete`: removes selected related email/activity item when available.
- `Campaigns` / `Add Campaigns`: associates campaign records.
- `Social` / `Associate Twitter` / `Associate Facebook`: links social profiles.
- `Hierarchy View`: shows relationship hierarchy for contacts/accounts.
- `Member Accounts` / `New`: creates child/member account.
- `Stage History`: shows deal stage changes over time.
- `Competitors` / `New`: adds competitor information for a deal.
- `Contact Roles` / `Edit All`: edits all contact-role relationships on a deal.
- `Show Customize List Popup`: customizes columns in a related-list table.

Confirmation and modal actions:

- `Save`: commits form changes.
- `Cancel`: closes form/modal without saving.
- `OK` / `Done` / `Dismiss`: closes notification or completes modal step.
- `Delete`: confirms deletion when shown in confirmation context.
- `Leave Page`: discards unsaved changes and navigates away.
- `Stay on Page`: cancels navigation and keeps unsaved form open.
- `Yes, Leave Page` / `Stay Here`: alternate wording for the same unsaved-change confirmation.
- `Notify and remove` / `Remove and don't notify`: removes a user/relationship with or without sending notification.

Small-app implementation guidance:

- Implement non-destructive actions first: view, search, filter, sort, create, edit, relate, attach, notes.
- Gate destructive actions such as delete, mass delete, unassign, and leave-with-unsaved-changes behind confirmations.
- For MVP, `Run Macro`, `Find and Merge Duplicates`, `View Followers`, social association, marketplace, and full setup can be placeholders or later-phase features.

## Suggested MVP Scope

Build these first:

- CRM shell with module navigation and global search.
- Home dashboard with KPI cards, pipeline chart, recent records, and today activities.
- Reusable list view with custom views, filters, sorting, pagination, column visibility, and bulk select.
- CRUD for Leads, Contacts, Accounts, Deals, Tasks, Calls, Meetings, Campaigns.
- Lead conversion into Account, Contact, and Deal.
- Deal kanban pipeline.
- Notes/activity timeline on records.
- CSV import for Leads, Contacts, Accounts.
- Reports page with fixed charts.

Defer these:

- Documents file storage beyond simple attachments.
- Visitor tracking integration.
- Projects integration.
- Mass email and approval workflows.
- Full AI/Zia-style search.

## Suggested Data Model

Database target: MySQL 8+ with InnoDB.

Table naming convention:

- Start every CRM table name with `Crm`.
- End every CRM table name with `Details`.
- Use PascalCase table names, for example `CrmLeadDetails`.
- Use `BIGINT UNSIGNED AUTO_INCREMENT` primary keys.
- Use `DATETIME DEFAULT CURRENT_TIMESTAMP` timestamps.
- Use `JSON` columns for flexible view/filter/activity metadata when needed.

Core entities:

- `CrmUserDetails`: id, name, email, role.
- `CrmLeadDetails`: id, ownerId, firstName, lastName, company, email, phone, source, status, rating, address fields, convertedAccountId, convertedContactId, convertedDealId.
- `CrmContactDetails`: id, ownerId, accountId, firstName, lastName, email, phone, mobile, title, department, address fields, reportsToContactId.
- `CrmAccountDetails`: id, ownerId, name, phone, website, industry, type, annualRevenue, employees, parentAccountId, billingAddress, shippingAddress.
- `CrmDealDetails`: id, ownerId, accountId, contactId, name, amount, stage, probability, closingDate, source.
- `CrmTaskDetails`: id, ownerId, subject, status, priority, dueDate, relatedType, relatedId.
- `CrmMeetingDetails`: id, ownerId, title, startAt, endAt, location, relatedType, relatedId.
- `CrmCallDetails`: id, ownerId, subject, callType, startAt, durationSeconds, result, relatedType, relatedId, contactId.
- `CrmCampaignDetails`: id, ownerId, name, type, status, startDate, endDate, budgetedCost, actualCost, expectedRevenue.
- `CrmCampaignMemberDetails`: id, campaignId, memberModule, memberRecordId, status.
- `CrmNoteDetails`: id, authorId, relatedType, relatedId, body, createdAt.
- `CrmAttachmentDetails`: id, relatedType, relatedId, filename, mimeType, size, createdAt.
- `CrmActivityLogDetails`: id, actorId, relatedType, relatedId, action, metadata, createdAt.
- `CrmDealStageHistoryDetails`: id, dealId, stage, amount, probability, expectedRevenue, closingDate, changedAt.
- `CrmDealContactRoleDetails`: id, dealId, contactId, roleName, isPrimary.
- `CrmDealCompetitorDetails`: id, dealId, competitorName, strengths, weaknesses.
- `CrmCustomViewDetails`: id, ownerId, moduleName, name, visibility, selectedColumns, sortConfig.
- `CrmSavedFilterDetails`: id, customViewId, filterGroup.

## UI Guidance for a Zoho-Like Feel

- Keep the layout compact and data-first.
- Use a persistent navigation rail/header.
- Use tables and kanban boards as the main visual surfaces.
- Use icon buttons for common actions: search, filter, sort, refresh, import, more, edit, delete.
- Keep cards only for dashboards, repeated summary widgets, and record panels.
- Avoid a landing page; open directly into the CRM workspace.
- Use restrained colors with clear status chips for stages, priorities, and statuses.
- Make empty states actionable, for example `Create Lead` or `Import Leads`.

## Implementation Checklist

- [x] Audit Zoho CRM module navigation.
- [x] Audit core list-view patterns.
- [x] Audit available detail views for Leads, Contacts, Accounts, and Deals.
- [x] Audit visible UI actions and explain expected behavior.
- [x] Define suggested MVP scope and data model.
- [x] Inspect existing app codebase and identify current implementation state.
- [x] Create Spring Boot backend project foundation.
- [x] Create MySQL Flyway migration for core CRM tables.
- [x] Create Zoho-style read APIs for core modules and related lists.
- [x] Create app shell and navigation.
- [x] Add global search UI.
- [x] Add dashboard widgets.
- [x] Build reusable list view.
- [x] Build initial detail panel pattern.
- [x] Build reusable record form.
- [x] Add Leads CRUD and conversion.
- [x] Add Contacts CRUD.
- [x] Add Accounts CRUD.
- [x] Add Deals list and kanban.
- [x] Add Tasks, Meetings, Calls.
- [x] Add Campaigns.
- [x] Add Notes and activity timeline.
- [x] Add fixed Reports.
- [x] Preserve module URLs on refresh.
- [x] Add record detail URLs.
- [x] Add backend SPA fallback for production refresh support.
- [ ] Add CSV import for core modules. Implementation is complete at build level; manual/browser submit verification is still pending.
- [ ] Add role/owner fields if multi-user support is needed.

## Progress Log

Use this section as the running project diary. Update it whenever implementation starts, a module is completed, or Zoho needs to be revisited.

### 2026-05-30

- Created the initial Zoho CRM feature audit from live Chrome access.
- Added module notes for Home, Leads, Contacts, Accounts, Deals, Tasks, Meetings, Calls, Feeds, Campaigns, Documents, Visits, Projects, and Reports.
- Added detail-view notes for available Lead, Contact, Account, and Deal records.
- Added a UI action reference for navigation, list views, bulk actions, detail actions, related-list actions, and confirmations.
- Decision: current audit is enough to start building. Next step is implementation, then compare the app against Zoho as needed.
- Confirmed MySQL as the database target and adopted table naming convention: `Crm` prefix plus `Details` suffix.
- Started implementation with `backend` and `frontend` folders.
- Added Spring Boot backend skeleton with Hibernate/JPA entities, Flyway migration, repositories, dashboard API, settings API, and Zoho-style module/related-list read APIs.
- Added React JavaScript frontend with CRM navigation, global search, dashboard KPIs, module list view, filter panel, and detail panel.
- Backend verification is pending because Java and Maven are not currently available on PATH in this environment.
- Frontend production build passed with `npm run build`.
- Frontend dev server verified at `http://127.0.0.1:5191`. Ports `5173` and `5174` were already occupied by other local apps.
- Vite needed to run outside the sandbox on Windows to avoid a `spawn EPERM` source-serving error.
- Backend old jar lock was resolved by stopping only the standalone `kiran-crm-backend` process that was using `backend/target/kiran-crm-backend-0.0.1-SNAPSHOT.jar`.
- Backend package passed again after the lock was cleared.
- Backend is now running on `http://127.0.0.1:8090` against the isolated MySQL schema `kiran_crm_app`.
- Verified live API responses:
  - `GET /api/crm/v1/dashboard`
  - `GET /api/crm/v1/Leads`
  - `GET /api/crm/v1/Accounts`
  - `GET /api/crm/v1/Accounts/1`
  - `GET /api/crm/v1/Accounts/1/Contacts`
  - `GET /api/crm/v1/Tasks`
- Rebuilt the frontend after pointing the default API base URL to `http://127.0.0.1:8090/api/crm/v1`.
- Browser verification completed at `http://127.0.0.1:5191`; the UI loaded live backend records and showed no console errors.
- Create Lead issue found after user testing: the form/button needed a real POST endpoint and the verified frontend port `5191` needed to be allowed by backend CORS.
- Create Lead is now working from the UI. Browser verification created lead `Final UiCreate` for `Final UI Company`, refreshed the Leads list, and dashboard `openLeads` increased to `3`.
- Account create API is now working. Verification created `Module Account`, and dashboard `accounts` increased to `2`.
- Contact create API is now working. Verification created `Module Contact` linked to `Module Account`, and dashboard `contacts` increased to `2`.
- Deal create API is now working. Verification created `Module Deal` linked to `Module Account` and `Module Contact`; dashboard `deals` increased to `2` and `pipelineAmount` increased to `4400000.00`.
- Shared frontend create form now supports Leads, Accounts, Contacts, and Deals. Production build passed after the change.
- User manual smoke test completed: Account, Contact, and Deal create forms are working in the browser.

## Current Build State

Backend created:

- Spring Boot project under `backend`.
- Java package root: `com.kirancrm`.
- Maven dependencies for Spring Web, Spring Data JPA, Validation, MySQL connector, Flyway, OpenAPI/Swagger, and tests.
- MySQL/Flyway migration: `V1__create_crm_core_tables.sql`.
- Core entities using agreed table naming convention:
  - `CrmUserDetails`
  - `CrmLeadDetails`
  - `CrmAccountDetails`
  - `CrmContactDetails`
  - `CrmDealDetails`
  - `CrmTaskDetails`
  - `CrmNoteDetails`
- Repository layer for users, leads, accounts, contacts, deals, tasks, and notes.
- API response envelope inspired by Zoho CRM APIs:
  - `data`
  - `info`
  - mutation result objects for future create/update/delete APIs.
- Initial API controllers:
  - `GET /api/crm/v1/dashboard`
  - `GET /api/crm/v1/{moduleApiName}`
  - `GET /api/crm/v1/{moduleApiName}/{recordId}`
  - `GET /api/crm/v1/{moduleApiName}/{recordId}/{relatedListApiName}`
  - `GET /api/crm/v1/settings/modules`
  - `GET /api/crm/v1/settings/fields?module=Leads`
- Development data loader under the `dev` profile.

Frontend created:

- React JavaScript + Vite project under `frontend`.
- CRM app shell with left module navigation.
- Global search bar.
- Home dashboard with KPI cards, amount-by-stage chart placeholder, and recent records.
- Module list view pattern with:
  - Custom view selector.
  - Filter button.
  - Sort button.
  - Refresh button.
  - Create button.
  - More and Actions buttons.
  - Advanced filter side panel.
  - Reusable table.
  - Empty states.
- Initial detail side panel with:
  - Back.
  - Send Email.
  - Convert for Leads.
  - Edit.
  - More Options.
  - Related tabs.
  - Business-card section.
  - Field grid.
- Fallback sample data so the UI works before the backend is running.

Verification completed:

- `npm install` completed in `frontend`.
- `npm run build` passed in `frontend`.
- Frontend dev server verified at `http://127.0.0.1:5191`.
- Backend Maven verification completed with local Maven and workspace-local dependency cache.
- `mvn test` passed for the backend. There are no tests yet, but compilation and dependency resolution succeeded.
- Backend jar packaging completed with `mvn package -DskipTests`.
- Backend jar startup is verified on port `8090`.
- Spring Boot starts correctly, connects to MySQL, validates Flyway, and serves CRM APIs.

Current environment notes:

- Java is installed at `C:\Program Files\Java\jdk-21`, but it is not available on PATH by default.
- Maven is not available on PATH in this environment.
- A local Maven distribution was downloaded to `tools/apache-maven-3.9.9`.
- Backend verification should use `JAVA_HOME=C:\Program Files\Java\jdk-21` and `tools/apache-maven-3.9.9/bin/mvn.cmd`.
- MySQL Server 8.3 is installed and the `MySQL83` Windows service is running.
- Port `3306` is reachable on `127.0.0.1`.
- Backend runtime passed MySQL authentication after valid credentials were provided.
- Existing `kiran_crm` schema is already used by another CRM/microservice setup and contains existing tables plus Flyway history tables.
- To avoid modifying existing data, this standalone app was switched to a separate database: `kiran_crm_app`.
- Backend is currently running at `http://127.0.0.1:8090`.
- Frontend is currently running at `http://127.0.0.1:5191`.
- Frontend is connected to the backend by default through `http://127.0.0.1:8090/api/crm/v1`; fallback sample records remain as a safety net if the backend is offline.

## Next Implementation Steps

Recommended order:

1. Verify horizontal table scroll in the UI for Leads, Deals, Contacts, and Campaigns after refresh.
2. Add stronger role enforcement for restricted actions and admin-only user management.
3. Add user management screen for admins: users, roles, status, and password reset/set flow.
4. Add bulk actions: multi-select, bulk delete, bulk status update, and bulk owner assignment.
5. Improve import workflow with result summary, failed-row details, validation errors, and duplicate hints.
6. Revisit Zoho CRM only when exact behavior is needed for conversion, forms, custom views, import, email composer, or role behavior.
7. Add functional global search across loaded CRM records.
8. Add row-level quick actions for open, edit, and admin delete.
9. Expand detail related-list tabs for existing account/contact/deal relationships.
10. Add a local email composer workflow from detail pages.
11. Run final build and browser verification for the new interaction set.

### Step Status Updates

- Java 21 check: completed. `java.exe` and `javac.exe` work from `C:\Program Files\Java\jdk-21\bin`.
- Maven PATH check: noted. `mvn` is not on PATH and no `mvnw.cmd` wrapper exists yet, so the local Maven download is used.
- Local Maven setup: completed. Apache Maven 3.9.9 is available under `tools/apache-maven-3.9.9`.
- Local Maven verification: completed. Maven runs with Java 21 using `JAVA_HOME=C:\Program Files\Java\jdk-21`.
- Backend compile/test verification: completed. `mvn test` passed using `tools/m2-repository` as the local Maven cache.
- Backend package verification: completed. Spring Boot jar was created successfully.
- Backend startup verification: completed. The app starts on port `8090`, connects to MySQL, and serves API requests.
- MySQL credential verification: completed. The provided `root` credentials work.
- Existing schema safety check: completed. `kiran_crm` is not empty and appears to belong to another CRM setup, so it will not be modified by this app.
- Database isolation update: completed. Backend default database changed to `kiran_crm_app`.
- MySQL installation check: completed. MySQL Server 8.3 is installed.
- MySQL service check: completed. `MySQL83` is running and port `3306` is reachable.
- MySQL authentication check: completed with provided credentials.
- Old backend jar lock cleanup: completed. Only the standalone `kiran-crm-backend` process was stopped; existing CRM microservices were left untouched.
- Backend package verification after cleanup: completed. `mvn package -DskipTests` passed.
- Backend runtime verification on port `8090`: completed. Spring Boot started, Flyway validated `kiran_crm_app`, and Tomcat is serving requests.
- Dashboard API verification: completed. Counts and pipeline amount returned from MySQL.
- Leads list API verification: completed. `GET /api/crm/v1/Leads` returned seeded lead data with owner details.
- Accounts list/detail API verification: completed. `GET /api/crm/v1/Accounts` and `GET /api/crm/v1/Accounts/1` returned seeded account data.
- Related-list API verification: completed. `GET /api/crm/v1/Accounts/1/Contacts` returned the related contact.
- Tasks API verification: completed. `GET /api/crm/v1/Tasks` returned an empty but valid paginated response.
- Frontend API base update: completed. Default API URL now points to the running backend on port `8090`.
- Frontend build verification after API update: completed. `npm run build` passed.
- Browser UI verification: completed. Local CRM UI loaded live backend data at `http://127.0.0.1:5191` with no console errors.
- Create Lead backend API: completed. Added and verified `POST /api/crm/v1/Leads` with Zoho-style mutation response.
- Create Lead frontend form: completed. Added and verified modal form from Home and Leads module toolbar.
- Frontend/backend CORS alignment: completed. Added local dev origins for ports `5173`, `5174`, and `5191`, and changed frontend default API base to `127.0.0.1`.
- Create Lead API verification: completed. API-created lead `Create ApiCheck` appears in `GET /api/crm/v1/Leads`.
- Create Lead browser verification: completed. UI-created lead `Final UiCreate` appears in the Leads table, and no browser console errors were reported.
- Account create backend API: completed. Added and verified `POST /api/crm/v1/Accounts`.
- Account create API verification: completed. API-created account `Module Account` appears in `GET /api/crm/v1/Accounts`.
- Contact create backend API: completed. Added and verified `POST /api/crm/v1/Contacts`.
- Contact create API verification: completed. API-created contact `Module Contact` appears in `GET /api/crm/v1/Contacts` linked to `Module Account`.
- Deal create backend API: completed. Added and verified `POST /api/crm/v1/Deals`.
- Deal create API verification: completed. API-created deal `Module Deal` appears in `GET /api/crm/v1/Deals` linked to `Module Account` and `Module Contact`.
- Core module create frontend forms: completed at build level. Shared modal form now supports Leads, Accounts, Contacts, and Deals, and `npm run build` passed.
- Account create browser form verification: completed by user manual smoke test.
- Contact create browser form verification: completed by user manual smoke test.
- Deal create browser form verification: completed by user manual smoke test.
- Activity module requirement: noted. Tasks, Calls, and Meetings must support create and edit flows.
- Calls and Meetings persistence: in progress. Added `CrmCallDetails` and `CrmMeetingDetails` entities, repositories, and Flyway V2 migration.
- Backend compile verification after edit/activity work: completed. `mvn test` passed with 40 compiled source files.
- Frontend build verification after edit/activity work: completed. `npm run build` passed.
- Flyway V2 migration verification: completed. `CrmCallDetails` and `CrmMeetingDetails` were created in `kiran_crm_app`.
- Core module edit frontend forms: completed at build level. Detail-panel Edit opens the shared modal for Leads, Accounts, Contacts, and Deals.
- Core module update backend APIs: completed and verified for Leads, Accounts, Contacts, and Deals.
- Deal update verification: completed. Updated deal `Edited Deal` preserved Account and Contact links and recalculated expected revenue.
- Tasks module create/edit backend APIs: completed and verified.
- Calls module persistence and create/edit APIs: completed and verified.
- Meetings module persistence and create/edit APIs: completed and verified.
- Activity module frontend forms: completed at build level for Tasks, Calls, and Meetings.
- User manual smoke test completed: edit forms for Leads, Accounts, Contacts, Deals and create/edit forms for Tasks, Calls, and Meetings are working in the browser.
- Delete support implementation: completed. Added reusable backend delete route and frontend confirmation modal.
- Delete build verification: completed. Backend `mvn test` and frontend `npm run build` passed after delete changes.
- Delete backend verification for core modules: completed. Temporary Lead, Account, Contact, and Deal records were created and deleted successfully.
- Delete backend verification for activity modules: completed. Temporary Task, Call, and Meeting records were created and deleted successfully.
- Delete Chrome UI verification: completed. In the user's Chrome browser, temporary Lead `Chrome DeleteCheck` and temporary Task `Chrome Delete Task` were deleted through the detail-panel Delete button and confirmation modal with no console errors.
- Lead conversion backend implementation: completed. Added conversion DTO/response, conversion link columns, Flyway V3 migration, and `POST /api/crm/v1/Leads/{id}/actions/convert`.
- Lead conversion frontend implementation: completed. Added Lead detail Convert modal with Account and optional Deal fields.
- Lead conversion build verification: completed. Backend `mvn test` and frontend `npm run build` passed after conversion changes.
- Lead conversion migration verification: completed. Flyway V3 added converted Account/Contact/Deal link columns to `CrmLeadDetails`.
- Lead conversion API verification: completed. Temporary lead `Convert ApiLead` converted into Account `5`, Contact `5`, and Deal `5`; lead status became `Converted`.
- Lead conversion UI verification: completed. Temporary lead `Chrome ConvertCheck` was converted from the Lead detail Convert modal; Lead status changed to `Converted` and linked Account/Contact/Deal ids were stored.
- Deal stage update backend API: completed. Added `PATCH /api/crm/v1/Deals/{recordId}/stage`.
- Deal stage probability behavior: completed. Stage updates apply defaults: Qualification `10`, Needs Analysis `20`, Value Proposition `40`, Negotiation `60`, Closed Won `100`, Closed Lost `0`.
- Deal kanban frontend view: completed. Deals module now has Kanban/List switching, stage-grouped deal cards, stage totals, and per-card stage selectors.
- Deal kanban build verification: completed. Backend `mvn test` and frontend `npm run build` passed after the deal kanban changes.
- Backend restart for deal stage endpoint: completed. The backend jar was repackaged and restarted on port `8090`.
- Deal stage API verification: completed. Live backend moved deal `6` to `Negotiation`; probability changed to `60`.
- Deal kanban browser verification: completed. In-app browser verification confirmed Deals opens in Kanban mode, Kanban/List switching works, a stage selector change persists after reload/reopen, and the tested deal was restored to its original stage.
- Swagger/OpenAPI contract check: completed. `GET /v3/api-docs` returned OpenAPI `3.0.1` from the running backend.
- Notes and activity timeline implementation: completed and browser verified. Added note creation API, note related-list display, timeline display, and open-activities display for record detail pages. Browser verification added a temporary Lead note, confirmed it appeared in Notes and Timeline, then deleted the temporary note.
- Campaigns implementation: completed and browser verified. Added `CrmCampaignDetails`, Flyway V4, Campaigns CRUD APIs, Campaigns create/edit UI, and list/detail/delete browser verification. Temporary API and browser Campaign records were removed after verification.
- Chrome UI verification for recent changes: completed. In the user's Chrome browser at `http://127.0.0.1:5191/`, verified Lead detail Notes can create a note, Timeline shows the note, Open Activities loads its empty state, and the temporary note was deleted. Verified Campaigns list displays a backend-created campaign, Campaign detail opens, delete confirmation works, the campaign is removed from the list, and no Chrome console errors were reported.
- Fixed Reports implementation: completed and browser verified. Added `GET /api/crm/v1/reports` with sales pipeline by stage, leads by status/source, activities by type, and campaign performance. Updated the Reports page to render fixed report tables and KPI cards. Backend `mvn test`, frontend `npm run build`, and browser verification passed with no console errors.
- CSV import implementation: completed at build level. Added reusable Import action and CSV import modal for modules with create forms, including expected-header display, file/text CSV input, quoted CSV parsing, required-field checks, and sequential create API calls. Frontend `npm run build` passed. Browser verification confirmed the Leads import modal opens and shows expected headers, but automated text/file entry is blocked by the browser automation clipboard/file-input limitation, so submit verification remains pending for manual Chrome testing.
- Module URL refresh support: completed. Frontend module state is now URL-backed, so routes such as `/leads`, `/contacts`, `/deals`, and `/reports` preserve the active module after refresh. Browser back/forward support was added, and invalid frontend paths fall back to Home.
- Record detail URL support: completed. Routes such as `/leads/{recordId}` and `/deals/{recordId}` restore the module and detail panel after refresh when the record exists. List rows and deal cards update the URL, and detail Back returns to the module route.
- Production SPA fallback: completed. Added a Spring MVC fallback controller that forwards extensionless frontend routes to `index.html` while excluding `/api`, OpenAPI/Swagger, actuator, and asset/file-extension paths. Backend compile verification passed with `mvn test` using the project-local Maven cache.
- Database-backed list controls: completed. Module list APIs now support saved views, field filters, sort field/order, and pagination using JPA specifications. Frontend module views now expose saved view selection, field filter input, sort controls, refresh, column selection, page size, and previous/next paging.
- Database-backed list verification: completed. Backend `mvn test`, backend `mvn package -DskipTests`, and frontend `npm run build` passed. Live API checks passed for Leads, Deals, and Tasks list queries with saved views, filters, sorting, and pagination. Frontend route `/leads` served successfully from the running Vite app.
- Direct record route states: completed. Frontend detail URLs now show explicit loading, not-found, and load-error side panels instead of relying on a toast redirect. Single-record API responses now report `info.count` as `0` when a record is missing.
- Direct record route verification: completed. Backend `mvn test`, backend `mvn package -DskipTests`, and frontend `npm run build` passed. Live API verification confirmed `/api/crm/v1/Leads/999999` returns empty data with `count: 0`, and list filtering/sorting still works after the backend restart.
- CSV import manual verification: completed by user. Leads import submit worked from the UI using the sample CSV file.
- Basic authentication and ownership: completed. Added password-backed dev login endpoints, current-user lookup, seeded sales user, frontend sign-in screen, sign-out control, role display, and authenticated API requests through `X-CRM-USER`.
- Basic authentication verification: completed. Backend `mvn test`, backend `mvn package -DskipTests`, and frontend `npm run build` passed. Flyway V5 added `password_hash` and seeded `sales@kirancrm.local`. Live API login works for `admin@kirancrm.local` with password `Kiran@123`. A temporary lead created as `sales@kirancrm.local` was owned by the sales user, appeared in that user's `My Leads` view, and was deleted after verification.
- Login UX cleanup: completed. Login form now opens without prefilled email/password values and uses normal browser autocomplete attributes.
- Logout confirmation: completed. Clicking the profile/user chip now opens an account menu. Logout is available from that menu and requires confirmation before clearing the session.
- Record table horizontal scroll: completed at build level. Record list tables now allow horizontal scrolling when columns exceed the visible width, and table width preserves wide column content instead of clipping right-side columns. Frontend `npm run build` passed after the fix. Manual UI verification is pending in Chrome.
- Step 1 horizontal table scroll verification: completed. Chrome verification at `http://127.0.0.1:5191/leads` after refresh confirmed the record table is wider than the list viewport and horizontal scrolling is available.
- Step 2 role enforcement: completed. Backend now requires Administrator role for delete, bulk delete, bulk owner assignment, and user-management APIs; sales-user API verification returned `403` for restricted users/delete requests, while admin user listing succeeded. Frontend hides admin-only Users navigation and delete controls for non-admin users.
- Step 3 admin user management screen: completed. Added an admin-only Users module with user table, Add User/Edit User modal, role/status fields, and optional password reset/set flow. Chrome verification confirmed sales users see an access-denied state at `/usersadmin`, while admin users see the Users navigation, Add User action, and existing user rows.
- Step 4 bulk actions: completed. Added record multi-select, bulk toolbar, bulk status update, bulk owner assignment, and admin-only bulk delete. API verification created temporary leads, bulk-updated Lead Status to `Qualified`, reassigned owner to `sales@kirancrm.local`, and bulk-deleted the temporary records. Chrome verification confirmed the list toolbar exposes Update Status, Assign Owner, Delete, Apply, and Clear after selecting records.
- Step 5 import workflow result handling: completed. CSV import now shows a result summary, failed-row details, required-field validation errors, and duplicate hints before submit. Chrome verification used an invalid Leads CSV and confirmed the modal displayed `0 imported, 2 failed, 3 total`, a missing Last Name error, and a duplicate `lastName` hint without creating records.
- Step 6 global search: completed at build level. The top search box now searches loaded CRM records across modules, shows a compact result panel with module/owner context, and opens the selected record detail route. Frontend `npm run build` passed after the change.
- Step 7 row-level quick actions: completed at build level. List rows now expose a More actions menu with Open, Edit, and admin-only Delete while preserving row-click open behavior and checkbox bulk selection behavior. Frontend `npm run build` passed after the change.
- Step 8 related-list detail tabs: completed at build level. Detail panels now use module-specific related tabs: Accounts show Contacts and Deals, Contacts show Deals, and those tabs load existing backend related-list data into compact related-record rows. Frontend `npm run build` passed after the change.
- Step 9 email composer workflow: completed at build level. Detail-page `Send Email` now opens a Compose Email modal with recipient, subject, and message fields, prefills the record email when present, validates recipient/subject, and confirms with an `Email prepared` toast. Frontend `npm run build` passed after the change.
- Step 10 new interaction verification: completed. Frontend `npm run build`, backend `mvn test` with the project-local Maven cache, and live dashboard API checks passed. Chrome verification at `http://127.0.0.1:5191` confirmed the search input, row action controls, detail `Send Email` button, and Account related Contacts tab render correctly with live related data and no browser console errors.
- Step 11 Feeds workspace: completed at build level. Added a Feeds module to navigation with a team-feed workspace, post composer, feed character count, and activity-style feed cards seeded with CRM updates. Frontend `npm run build` passed after the change.
- Step 12 Documents workspace: completed at build level. Added a Documents module to navigation with a document library, searchable/filterable document rows, linked-module metadata, and an attach-document form for adding file metadata. Frontend `npm run build` passed after the change.
- Step 13 Visits workspace: completed at build level. Added a Visits module to navigation with website visitor KPIs, status filtering, source/page details, visitor status pills, and a Convert action that marks a visit for lead creation and opens the Lead form. Frontend `npm run build` passed after the change.
- Step 14 Projects workspace: completed at build level. Added a Projects module to navigation with delivery project cards, account/deal links, status filtering, inline status changes, progress bars, due dates, owners, and milestone chips. Frontend `npm run build` passed after the change.
- Step 15 Approvals workspace and module verification: completed. Added an Approvals module to navigation with Lead/Contact approval queue cards, pending/approved KPIs, approve/reject actions, and decision state. Verification passed with frontend `npm run build`, backend `mvn test`, live dashboard API check, and Chrome checks for `/feeds`, `/documents`, `/visits`, `/projects`, and `/approvals`; all five pages rendered expected headings/content with no browser console errors.
- Step 16 Attachments related tab: completed at build level. Detail panels now have a functional Attachments tab with seeded record-specific attachments, attachment metadata rows, and an Attach form for adding file metadata locally. Frontend `npm run build` passed after the change.
- Step 17 Emails related tab: completed at build level. Detail panels now render an Emails related list with `Mails`, `Drafts`, and `Scheduled` sub-tabs, seeded email rows, timestamps/statuses, and a `Compose Email` action wired to the existing composer. Frontend `npm run build` passed after the change.
- Step 18 Closed Activities related tab: completed at build level. Detail panels now include Closed Activities with completed task/call style rows. Frontend `npm run build` passed after the change.
- Step 19 Campaigns related tab: completed at build level. Lead, Contact, Account, Deal, and Campaign detail panels now expose campaign-related rows. Frontend `npm run build` passed after the change.
- Step 20 Account hierarchy/member accounts tab: completed at build level. Account detail panels now include Member Accounts with child-account style rows. Frontend `npm run build` passed after the change.
- Step 21 Contact reporting hierarchy tab: completed at build level. Contact detail panels now include Reporting Contacts with hierarchy-style rows. Frontend `npm run build` passed after the change.
- Step 22 Related-list verification: completed at build level. Frontend `npm run build` passed for Closed Activities, Campaigns, Member Accounts, and Reporting Contacts detail-tab updates.
- Step 23 Deal contact roles, competitors, and social association tabs: completed at build level. Deal detail panels now include Contact Roles with add/unassign behavior and Competitors with add behavior. Lead, Contact, and Account detail panels now include Social association with network and handle capture. Frontend `npm run build` passed; local frontend and backend endpoints returned HTTP 200. Chrome visual automation was unavailable in this session because the browser-control runtime tool was not exposed.
- Step 24 Custom view management: completed and Chrome verified. Module lists now support local custom views with name, filter field/value, sort, page size, and visible columns. Chrome verification saved a temporary Leads custom view, confirmed it appeared in the view dropdown and Manage dialog, deleted it, and found no console errors.
- Step 25 Tasks Kanban workflow: completed at build/API level. Tasks now default to a Kanban/List switch, group cards by status, show priority/due-date context and overdue counts, and persist card status changes through the Tasks bulk-status API. Frontend `npm run build` passed, `/tasks` returned HTTP 200, and a temporary API task was moved from `Not Started` to `In Progress` then deleted.
- Step 26 Meetings calendar workflow: completed and Chrome verified. Meetings now default to a Calendar/List switch with day-grouped agenda columns, meeting time, location, related-record context, and an Edit shortcut on each event card. Frontend `npm run build` passed, `/meetings` and the Meetings API returned HTTP 200, temporary API/Chrome meetings were created and deleted, Chrome confirmed Calendar/List switching, event rendering, Edit Meeting modal values, and no console errors.
- Step 27 Calls timeline workflow: completed at build/API level. Calls now default to a Timeline/List switch with call-type lanes, call date/time, duration, related-record context, and Edit shortcuts. Frontend `npm run build` passed, `/calls` and the Calls API returned HTTP 200, and temporary API/Chrome setup calls were created/read/deleted. Chrome UI verification is pending because the Chrome security policy blocked navigation to `http://127.0.0.1:5191` in this session.
- Step 28 Detail quick activity creation: completed at build/API level. Record detail Open Activities now has Add Task, Add Call, and Add Meeting actions that open the existing create forms with the current record prefilled as Related Module and Related Record ID. Frontend `npm run build` passed, `/leads` and Leads API returned HTTP 200, and temporary Task/Call/Meeting records linked to Lead `1` appeared in that Lead's Open Activities related list before cleanup. Chrome UI verification is pending because the Chrome security policy blocked navigation to `http://127.0.0.1:5191` in this session.
- Step 29 Products workspace: completed at build level. Added a Products module to navigation with product catalog KPIs, category filtering, product code/vendor/category fields, unit price, tax rate, stock context, and inline active/inactive status changes.
- Step 30 Quotes workflow: completed at build level. Added a Quotes module with quote KPIs, stage filtering, account/deal linkage, line items, tax and discount rollups, quote totals, validity dates, and inline quote stage changes.
- Step 31 Sales Orders workflow: completed at build level. Added a Sales Orders module with order fulfillment KPIs, status filtering, quote linkage, due dates, order value, fulfillment notes, and inline order status changes.
- Step 32 Invoices workflow: completed at build level. Added an Invoices module with invoice KPIs, status filtering, sales-order linkage, due dates, invoice value, outstanding balance, and inline payment/status changes.
- Step 33 Inventory/transaction module verification: partially completed. Frontend `npm run build` passed and local routes `/products`, `/quotes`, `/salesorders`, and `/invoices` returned HTTP 200 from the running Vite app. Chrome visual verification is pending because the Chrome automation runtime tool was not exposed in this session.
- Step 34 Product catalog refinement: completed at build level. Products now support catalog text search plus category and active/inactive filters.
- Step 35 Quote-to-order workflow: completed at build level. Quotes now expose a Create Sales Order action that accepts the quote and creates a confirmed sales order if one does not already exist.
- Step 36 Sales-order-to-invoice workflow: completed at build level. Sales Orders now expose a Create Invoice action that marks the order delivered and creates a sent invoice if one does not already exist.
- Step 37 Invoice payment workflow: completed at build level. Invoices now show outstanding balance in the transaction row and expose a Record Payment action that clears the balance and marks the invoice paid.
- Step 38 Commerce workflow verification: partially completed. Frontend `npm run build` passed and local routes `/products`, `/quotes`, `/salesorders`, and `/invoices` returned HTTP 200 from the running Vite app. Chrome visual verification is pending because the Chrome automation runtime tool was not exposed in this session.
- Step 39 Vendors workspace: completed at build level. Added a Vendors module to navigation with vendor search, active/inactive filtering, vendor spend/open-PO metrics, owner/contact context, and inline status changes.
- Step 40 Purchase Orders workflow: completed at build level. Added a Purchase Orders module with procurement KPIs, status filtering, vendor/product rows, due dates, open value, received value, and inline receive/cancel status changes.
- Step 41 Cases workspace: completed at build level. Added a Cases module with support KPIs, status and priority filtering, kanban-style case lanes, account/contact context, due dates, and inline case status changes.
- Step 42 Solutions workspace: completed at build level. Added a Solutions module with knowledge-base search, category filtering, article state, owner, case-usage counts, and draft/published/archive status changes.
- Step 43 New module verification: completed. Frontend `npm run build` passed, local routes `/vendors`, `/purchaseorders`, `/cases`, and `/solutions` returned HTTP 200, and Chrome verification confirmed each page rendered expected headings/content, core filters/status controls worked, and no browser console errors were reported.
- Step 44 Cases SLA workflow: completed at build level. Cases now show channel, age/SLA context, SLA breach-risk KPI, channel filtering, and an Escalate action that moves open cases into the escalated lane.
- Step 45 Case-to-Solution workflow: completed at build level. Cases now suggest matching published Solutions by topic and can link a suggested article to a case, updating case status and article usage count.
- Step 46 Solutions knowledge-base workflow: completed at build level. Solutions now include summaries, preview selection, helpful-vote tracking, and richer search across article summary text.
- Step 47 Approval queue workflow: completed at build level. Approvals now include module/status filters, reviewer notes, retained rejected records, and visible decision metadata.
- Step 48 Approval rules workflow: completed at build/local route level. Approvals now include a rules panel with active toggles, approver/condition context, and active-rule KPI; frontend build passed and `/approvals` returned HTTP 200 from the local Vite app.
- Step 49 Rule-driven approval queue: completed at build/local route level. Active approval rules now generate the approval queue across Leads, Contacts, and Deals, with the triggering rule and condition shown on each queue item. Approval decisions retain reviewer notes and decision history for the current filters.
- Step 50 Approval rule management refinement: completed at build/local route level. Approvals now support creating and editing rules from the workspace, including module-specific condition choices, approver assignment, and active-state control.
- Step 51 Approval workflow verification: partially completed. Frontend `npm run build` passed, local `/approvals` returned HTTP 200, and the backend dashboard API returned HTTP 200. Chrome visual verification remains pending because the Chrome automation runtime tool was not exposed in this session.
- Step 52 Forecasts module: completed at build level. Added Forecasts to CRM navigation with a dedicated `/forecasts` workspace for sales forecast management.
- Step 53 Forecast rollups: completed at build level. Forecasts now compute target, weighted forecast, commit, best-case, pipeline, and attainment metrics from Deals.
- Step 54 Forecast target and owner workflow: completed at build level. Forecasts now include period and owner filters plus editable owner-level targets.
- Step 55 Deal forecast categories: completed at build level. Each deal can be classified as Pipeline, Best Case, Commit, or Omitted, and rollups update from those categories.
- Step 56 Forecast workflow verification: partially completed. Frontend `npm run build` passed, local `/forecasts` returned HTTP 200, and the backend dashboard API returned HTTP 200. Chrome visual verification remains pending because the Chrome automation runtime tool was not exposed in this session.
- Step 57 Workflow automations module: completed at build level. Added Automations to CRM navigation with a dedicated `/automations` workspace for workflow rule management.
- Step 58 Workflow rule model and execution state: completed at build level. Added seeded workflow rules, execution logs, active/inactive toggles, run counts, and last-run metadata.
- Step 59 Workflow rule builder: completed at build level. Added a rule builder with module-specific triggers, conditions, actions, active-state control, and matching-record preview.
- Step 60 Workflow execution actions: completed at build level. Manual rule execution now records an execution log, updates rule run metadata, and can queue a follow-up task for matching CRM records.
- Step 61 Workflow automation verification: partially completed. Frontend `npm run build` passed, local `/automations` returned HTTP 200, and the backend dashboard API returned HTTP 200. Chrome visual verification remains pending because the Chrome automation runtime tool was not exposed in this session.
- Step 62 Blueprints module: completed at build level. Added Blueprints to CRM navigation with a dedicated `/blueprints` workspace.
- Step 63 Blueprint process library: completed at build level. Added seeded Deal, Lead, and Case blueprint definitions with stages, owner, active state, and transition checklists.
- Step 64 Guided blueprint transitions: completed at build level. Blueprint records now show current stage and can advance through the allowed next stage while recording transition history.
- Step 65 Blueprint process visualization: completed at build level. The Blueprints workspace now includes stage maps, stage record counts, process cards, checklist chips, governed record rows, and transition history.
- Step 66 Blueprint workflow verification: partially completed. Frontend `npm run build` passed, local `/blueprints` returned HTTP 200, and the backend dashboard API returned HTTP 200. Chrome visual verification remains pending because the Chrome automation runtime tool was not exposed in this session.
- Step 67 Scoring module: completed at build level. Added Scoring to CRM navigation with a dedicated `/scoring` workspace for lead scoring and assignment.
- Step 68 Lead scoring rules: completed at build level. Added seeded scoring rules with field/operator/value/score/active state and hot/warm/cold lead grading.
- Step 69 Assignment rules workflow: completed at build level. Added assignment rules with conditions, owner routing, active toggles, and new/edit rule form.
- Step 70 Lead assignment action and log: completed at build level. Scored leads now show recommended owner/rule, support assignment action, and record assignment history.
- Step 71 Scoring workflow verification: partially completed. Frontend `npm run build` passed, local `/scoring` returned HTTP 200, and the backend dashboard API returned HTTP 200. Chrome visual verification remains pending because the Chrome automation runtime tool was not exposed in this session.
- Step 72 Territories module: completed at build level. Added Territories to CRM navigation with a dedicated `/territories` workspace.
- Step 73 Territory rule model: completed at build level. Added seeded territories with region, owner, matching rule, target, active state, and assignment history.
- Step 74 Territory rollups and matching: completed at build level. Territory cards now show matched accounts, target, and matched pipeline based on account/deal data.
- Step 75 Territory reassignment workflow: completed at build level. Account rows show open deals, pipeline, current territory, and support manual territory reassignment with log entries.
- Step 76 Territory workflow verification: partially completed. Frontend `npm run build` passed, local `/territories` returned HTTP 200, and the backend dashboard API returned HTTP 200. Chrome visual verification remains pending because the Chrome automation runtime tool was not exposed in this session.
- Step 77 Data Quality module: completed at build level. Added Data Quality to CRM navigation with a dedicated `/dataquality` workspace.
- Step 78 Duplicate detection workflow: completed at build level. Data Quality now detects duplicate candidate groups across Leads, Contacts, and Accounts using common email, phone, website, and name fields.
- Step 79 Missing-field and standardization checks: completed at build level. Data Quality now shows missing-field issues and standardization suggestions for lead source casing and account website formatting.
- Step 80 Data quality actions and logs: completed at build level. Duplicate groups can be marked merged, quality issues can be ignored, and actions are written to a quality log.
- Step 81 Data Quality verification: partially completed. Frontend `npm run build` passed, local `/dataquality` returned HTTP 200, and the backend dashboard API returned HTTP 200. Chrome visual verification remains pending because the Chrome automation runtime tool was not exposed in this session.
- Step 82 Audit Logs module: completed at build level. Added Audit Logs to CRM navigation with a dedicated `/auditlogs` workspace.
- Step 83 Audit event model: completed at build level. Added seeded audit events with module, action, actor, record, time, risk, and detail fields.
- Step 84 Audit filtering and risk workflow: completed at build level. Audit Logs now supports module/action/risk filters, high/medium/low risk indicators, and compliance KPIs.
- Step 85 Audit review and export workflow: completed at build level. Audit events can be marked reviewed with notes, and filtered export preparation is tracked in an export history.
- Step 86 Audit Logs verification: partially completed. Frontend `npm run build` passed, local `/auditlogs` returned HTTP 200, and the backend dashboard API returned HTTP 200. Chrome visual verification remains pending because the Chrome automation runtime tool was not exposed in this session.
- Step 87 Client Portal module: completed at build level. Added Client Portal to CRM navigation with a dedicated `/clientportal` workspace.
- Step 88 Portal contact access workflow: completed at build level. Added portal contacts with account, email, access areas, status, last login, invite action, and status controls.
- Step 89 Customer-visible records: completed at build level. Client Portal now shows customer-facing cases plus shared invoice/document summary by account.
- Step 90 Portal activity workflow: completed at build level. Portal invitations and status updates now write to a portal activity log.
- Step 91 Client Portal verification: partially completed. Frontend `npm run build` passed, local `/clientportal` returned HTTP 200, and the backend dashboard API returned HTTP 200. Chrome visual verification remains pending because the Chrome automation runtime tool was not exposed in this session.
- Step 92 CSV import wizard refinement: completed and Chrome verified. Imports now include header-to-field mapping, duplicate matching by module field, skip/import duplicate policy, ready/skipped/needs-fix counters, and clearer import results. Frontend `npm run build` passed, and Chrome verified the Leads import modal at `/leads` with a duplicate email sample: mapping rendered, duplicate handling reported 1 skipped row and 1 ready row, and the clean verification tab had no console errors.
- Step 93 Mass email workflow: completed and Chrome verified. Leads and Contacts list selections now expose a Mass Email bulk action that opens a multi-recipient composer with recipient review, missing-email skips, send/draft/schedule modes, and recipient chips. Frontend `npm run build` passed, and Chrome verified the Leads flow at `/leads`: two selected records opened the mass composer, scheduling completed with a toast, and the verification tab had no console errors.
- Step 94 Detail More Options workflow: completed and Chrome verified. Detail headers now expose functional secondary actions: Clone opens a prefilled create form, Print Preview shows a printable record summary, Find and Merge Duplicates opens duplicate candidate review, and View Followers shows follower rows. Frontend `npm run build` passed, and Chrome verified these actions from a Lead detail page at `/leads` with no console errors.
- Step 95 Detail macro workflow: completed and Chrome verified. Detail headers now expose `Run Macro`, with saved macro choices, one-click execution, run log updates, and queued macro activity rows that appear under Open Activities. Frontend `npm run build` passed, and Chrome verified the Leads detail flow at `/leads` with no console errors.
- Step 96 Backend API test safety net: completed at test level. Added Spring MVC controller tests covering list envelope behavior, lead create validation, lead conversion, deal stage probability updates, notes related-list behavior, admin-only delete protection, dashboard rollups, and reports rollups. Backend Maven test lifecycle passed with 7 tests. Local frontend and backend smoke checks returned HTTP 200; Chrome visual verification was not available because the Chrome automation runtime tool was not exposed in this session.

## Zoho Recheck Queue

Only access Zoho CRM again after asking the user. Track future questions here:

- Lead conversion: exact modal steps, required fields, and post-conversion navigation.
- Create/edit forms: exact section order and required-field behavior for each module.
- Filter builder: condition operators, saved filter behavior, and UI states.
- Custom view builder: columns, criteria, sharing, and default-view behavior.
- Import wizard: upload, field mapping, duplicate handling, and confirmation steps.
- Email composer: compose modal layout, draft/scheduled tabs, and send behavior.
