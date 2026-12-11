# Set up incident.io for a Launchbase project

Use this walkthrough for an incident.io Basic workspace. Launchbase is the worked example. For another project, substitute its name, environment, responders, Slack workspace, and customer-facing components. Create a distinct alert source for each environment whose alerts should be routed differently. Projects covered by the same responders can share a schedule and escalation path.

Prometheus detects a condition. Alertmanager forwards firing and resolved events to an incident.io **alert source**. An **alert rule** can turn a matching alert into a page or an incident. A **page** contacts the scheduled responder. A **declared incident** creates a response channel and an announcement in Slack. The **public status page** is where responders publish customer-facing updates.

## 1. Connect the Slack workspace

Install the incident.io Slack app in the workspace where responders work. Launchbase uses `raashed-projects`. In Slack, open the **incident** app DM. The installation message identifies the announcement channel, `#incidents` in Launchbase. Open that channel and check for the incident.io welcome message. Send a test from your personal notification preferences to verify Slack DM delivery.

<details>
<summary>Launchbase screenshots (2)</summary>

**Slack workspace selected for Launchbase**

![Slack workspace selected for Launchbase](incident-io-images/slack-workspace.png)

**Installation confirmation and Slack test DM**

![Installation confirmation and Slack test DM](incident-io-images/slack-installed.png)

</details>

## 2. Create the alert source

1. In incident.io, open **On-call → Alert routing → Sources → Create source**. On a new workspace, **On-call → Alerts → Get started** also opens the source wizard.
2. Search for **Prometheus**, select **Prometheus Alertmanager**, enter **Launchbase Dev** as the unique name, and click **Continue**.
3. Under **Connect**, select **Native notifier (v0.29+)**. The Compose image supports it. Choose **Apply Alertmanager’s grouping**. Keep this screen available for the receiver URL and source token. After saving the source, **Manage connection** reopens these instructions.
4. Continue to **Configure**. If the wizard reports that it has received no test alert, **Continue anyway** lets you configure the source before starting Compose.
5. Keep the default title and description mappings. For this development source, edit **Priority → A static value → P5**, then **Apply** and **Save**. Use **Team settings** to assign the owning team if appropriate. Check that **Launchbase Dev** appears under **Sources**.

Use the dashboard workflow for Basic. The Terraform export drawer generates resource configuration. Applying it requires workspace API access and a separate management credential. The source token below is for alert ingestion. [Provider authentication](https://registry.terraform.io/providers/incident-io/incident/latest/docs).

<details>
<summary>Launchbase screenshots (11)</summary>

**Get started from the Alerts screen**

![Get started from the Alerts screen](incident-io-images/alerts-start.png)

**Search for the monitoring integration**

![Search for the monitoring integration](incident-io-images/source-picker.png)

**Select Prometheus Alertmanager and enter the source name**

![Select Prometheus Alertmanager and enter the source name](incident-io-images/source-name.png)

**Connect using the native notifier tab**

![Connect using the native notifier tab](incident-io-images/native-notifier.png)

**Continue to configuration before sending a test**

![Continue to configuration before sending a test](incident-io-images/continue-without-test.png)

**Configure the alert title, description, and team**

![Configure the alert title, description, and team](incident-io-images/source-configure.png)

**Launchbase Dev in the sources list**

![Launchbase Dev in the sources list](incident-io-images/source-created.png)

**Optional Terraform export drawer**

![Optional Terraform export drawer](incident-io-images/terraform-export.png)

**Reopen connection settings for the existing source**

![Reopen connection settings for the existing source](incident-io-images/manage-connection.png)

**Select the P5 development priority**

![Select the P5 development priority](incident-io-images/source-priority.png)

**Confirm the alert source was saved**

![Confirm the alert source was saved](incident-io-images/source-saved.png)

</details>

## 3. Connect the local Alertmanager receiver

From the repository root, create the private file once. Preserve an existing configured copy.

```sh
(umask 077; cp -n observability/alerts/incident-io.example.yaml observability/alerts/incident-io.local.yaml)
git check-ignore observability/alerts/incident-io.local.yaml
```

In the local file, replace the two placeholders under `incidentio_configs` with the full `url` and `alert_source_token` from **Manage connection**. Keep `send_resolved: true`. Keep the token out of Git, chat, and screenshots. Replace a token exposed during setup.

Set this entry in the repository-root `.env`:

```dotenv
ALERTMANAGER_CONFIG=./observability/alerts/incident-io.local.yaml
```

The service otherwise loads the local-only receiver. The container user needs read access to the private bind-mounted file. For a standard Linux Docker installation with the pinned image running as UID 65534, the following grants that user access. With user-namespace mapping, grant access to the corresponding host UID.

```sh
setfacl -m u:65534:r observability/alerts/incident-io.local.yaml
docker compose config -q
docker compose up -d otel-collector prometheus incident
docker compose ps prometheus incident otel-collector
```

After editing receiver credentials, recreate the service to pick up the mounted file. Docker assigns a free loopback port when it creates the incident container. Check readiness with `curl -fsS "http://$(docker compose port incident 9093)/-/ready"`. Check that the collector scrape is healthy in [Prometheus Targets](http://localhost:9090/targets).

## 4. Create a schedule and escalation path

1. Open **On-call → Schedules → Create schedule**. Name it **Launchbase Primary**. Under **Responders**, select the actual responders in rotation order. Launchbase used **Raashed**, Kolkata time, one concurrent shift, **All day**, and a weekly handover at 09:00 on Thursday. Use your team’s coverage hours.
2. Confirm the current shift in the preview, then click **Create schedule**. The saved schedule should show **On call now** and the expected person. A shift-start email verifies the schedule notification.
3. Optionally use **Connect Slack group** to keep a Slack user group in sync with **Currently on call**. This provides a mention such as `@launchbase-oncall`.
4. Open **On-call → Escalation paths → Create path**. Enter **Launchbase On-call**, select the owning team, and set **Level 1 → Notify → Launchbase Primary → Currently on-call**.
5. For the single-responder drill, choose **Notify once**, remove the **Retry** block, and leave **Repeat if the alert is not resolved** off. Click **Create**. Check the **Current responders** column. Add a backup level only when a real backup has agreed to cover it.

<details>
<summary>Launchbase screenshots (12)</summary>

**Create the first on-call schedule**

![Create the first on-call schedule](incident-io-images/schedule-start.png)

**Set the rotation hours and handover time**

![Set the rotation hours and handover time](incident-io-images/schedule-settings.png)

**Verify the selected responder in the schedule preview**

![Verify the selected responder in the schedule preview](incident-io-images/schedule-preview.png)

**Check who is currently on call**

![Check who is currently on call](incident-io-images/schedule-active.png)

**Optional Slack group synchronization**

![Optional Slack group synchronization](incident-io-images/schedule-slack-group.png)

**Create an escalation path**

![Create an escalation path](incident-io-images/path-start.png)

**Name the path and select the owning team**

![Name the path and select the owning team](incident-io-images/path-team.png)

**Target the currently on-call responder**

![Target the currently on-call responder](incident-io-images/path-target.png)

**Single notification level after removing retries**

![Single notification level after removing retries](incident-io-images/path-single-page.png)

**Saved escalation path and current responder**

![Saved escalation path and current responder](incident-io-images/path-created.png)

**Current on-call assignment in the sidebar**

![Current on-call assignment in the sidebar](incident-io-images/on-call-indicator.png)

**Shift-start email with local coverage hours**

![Shift-start email with local coverage hours](incident-io-images/shift-email.png)

</details>

## 5. Decide which alerts page someone

For Launchbase Dev, keep P5 collector warnings available for manual triage. A failed scrape means Prometheus has lost visibility into the collector. Confirm customer impact separately.

For an environment that needs automatic paging, open **On-call → Alert routing → Rules**. Create a rule scoped to that environment’s source and the alert conditions that warrant waking someone. Select the escalation action and target the project’s on-call path. Enable incident declaration only when matching alerts should also create an incident and a Slack announcement. Verify the rule with a matching test event and a nonmatching event. A manually acknowledged page verifies the escalation path alone.

## 6. Publish the status page

Open **Status Pages → Get started → Create status page**. Set the page title and choose an available hosted URL slug. Under **Components**, add the services customers recognize. Launchbase configured **Website** and **App**. Preview with **See how it looks**, review the components, and click **Go live** when ready. Open the hosted URL signed out and check the component names and **Subscribe to updates** button. [Launchbase status page](https://statuspage.incident.io/launchbase).

<details>
<summary>Launchbase screenshots (3)</summary>

**Enter the status page title and hosted URL**

![Enter the status page title and hosted URL](incident-io-images/status-page-create.png)

**Review the components and Go live control**

![Review the components and Go live control](incident-io-images/status-page-review.png)

**Launchbase status page with Website and App components**

![Launchbase status page with Website and App components](incident-io-images/status-page-public.png)

</details>

## 7. Verify each delivery path

| Test                                    | Action                                                                                                                                                                                                                                                                               | Evidence of success                                                                                                                                                                                                   |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prometheus → Alertmanager → incident.io | On a disposable dev stack with a healthy collector, stop it with `docker compose stop otel-collector`. Watch `CollectorScrapeDown` in Prometheus. Once incident.io receives it, restore the collector with `docker compose start otel-collector`. Restore it even if the test fails. | After two minutes of failed scrapes plus evaluation and notification delays, the alert fires. After recovery the same alert resolves. Check the source’s **Requests** and **Alerts** tabs, including the time filter. |
| Urgent paging                           | Under **On-call → Escalations → Escalate to someone**, select **Launchbase On-call**, enter “Launchbase paging test”, select **Urgent**, and leave **Also declare an incident** unchecked. Acknowledge the notification.                                                             | The escalation lists the intended responder and changes from **Triggered** to **Acknowledged**.                                                                                                                       |
| Slack channel announcement              | Declare an internal incident named “Launchbase Slack delivery drill — no customer impact”. Open `#incidents`, follow the response-channel link, then resolve the drill.                                                                                                              | The announcement contains the title, severity, status, and dedicated channel. Check the original post again for the updated status.                                                                                   |
| Public page and subscriptions           | Open the page signed out. To test subscriber delivery, subscribe with a test address you control and use a designated test page or a coordinated real update.                                                                                                                        | Anonymous access shows the intended components. Verify subscriber delivery separately by receiving the update.                                                                                                        |

<details>
<summary>Launchbase screenshots (5)</summary>

**Target Launchbase On-call with a manual test**

![Target Launchbase On-call with a manual test](incident-io-images/test-page.png)

**Escalation triggered for the current responder**

![Escalation triggered for the current responder](incident-io-images/test-triggered.png)

**Manual paging test acknowledged by Raashed**

![Manual paging test acknowledged by Raashed](incident-io-images/test-acknowledged.png)

**Slack announcement channel before declaring an incident**

![Slack announcement channel before declaring an incident](incident-io-images/slack-feed.png)

**Delivered drill announcement with a dedicated channel**

![Delivered drill announcement with a dedicated channel](incident-io-images/slack-drill.png)

</details>

**Launchbase verification record.** An isolated Prometheus instance evaluated the project’s collector rule and delivered firing and recovery notifications through Alertmanager. Raashed acknowledged the urgent manual page. Slack delivered the test DM and posted the declared drill in `#incidents` with its response channel. The public page returned HTTP 200 without cookies. Automatic alert-to-page routing, the Slack post’s final resolved state, and subscriber email delivery remain unverified.
