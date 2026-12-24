# FileFerry

1. Sign in to a [FileFerry](https://fileferry.tinysmartapps.com/) client with the account whose credits you want to use.
2. Open **Settings → Upload token** and select **Copy upload token**.
3. In Automatisch, add a FileFerry connection. Give it a name, paste the token into **Upload token**, and save.
4. Run **Get credits** to check the remaining storage and download allowance. This check does not upload a file.

Keep the upload token in the connection. Anyone with it can use your credits. Use the same account in FileFerry to manage shares and check usage.

## Share a report

Add **Share file** after the step that produces the report. Set **File name** to `sales-report.csv`, map the CSV text to **File content**, and select **Text (UTF-8)**. Set **Keep file for days** to `1` and leave **Direct download** set to **No** to use the FileFerry download page.

For a PDF, use **HTTP Request → Custom request** to fetch the file first. Map its Base64 `data` output to **File content**, select **Base64**, and use a name ending in `.pdf`. Pasting a URL into the text field shares the URL as text. The decoded file can be up to 25 MiB.

You can set an HTTPS logo URL and a separate download password. Automatisch stores action inputs, including file content and any download password, in run history. Limit access to flows and their history. Use a unique file password and share it separately from the link.

Testing **Share file** creates a real share and consumes credits. Map `downloadUrl` to the next step, such as an email. The other outputs are `fileName`, `fileSize` in bytes, and `keepForDays` (1–365). Treat the link as private.
