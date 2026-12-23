**English** | [Português](LGPD.pt-BR.md)

# Data protection rules (LGPD)

These rules apply to the front-desk package app. LGPD is Brazil's General Data Protection Law. This is not legal advice: the condominium (data controller) must validate them with whoever handles its LGPD compliance.

## Data the app stores
- Name and apartment of the recipient resident.
- Photo of the package (the label may show name, address, phone or CPF, the Brazilian taxpayer ID).
- Name and apartment of whoever picked it up.
- Name and username of doormen and admin, with date and time of each record and pickup.
- Profile photo of doormen and admin, if uploaded (private `avatares` bucket).

## Rules
1. **Only what is necessary.** Do not ask anyone for CPF, phone, email or ID documents. If another piece of data is needed, this rule is reviewed first.
2. **Single purpose.** The data serves only to control package delivery. No marketing, routine surveillance or sharing with third parties.
3. **Retention.** Picked-up packages are deleted, with the photo, 30 days after pickup (automatic). Pending packages stay until someone picks them up; the admin should delete refused or abandoned ones (the condominium decides the maximum period, suggested 90 days).
4. **Least access.** Each person has their own account, no shared accounts. Doormen only record and mark pickup. Only the admin deletes, exports the spreadsheet and creates accounts. When a doorman leaves, the admin changes or removes the account the same day.
5. **Private photos.** The bucket is not public; a photo only opens with a signed link that expires in 1 hour. Never paste a photo link into a group chat.
6. **The spreadsheet is personal data.** The file the admin downloads holds names and apartments. Keep it in a protected place, do not send it by ordinary message and delete it when no longer needed.
7. **Data subject rights.** A resident may ask for confirmation, a copy, correction or deletion of their data. The admin handles it by deleting the package in the app and, if there is a spreadsheet, deleting its row. Answer within 15 days.
8. **Incidents.** If a key leaks or someone unauthorized accesses data: change the database password and the keys in Supabase, record what happened, and the condominium decides about notifying the ANPD (the data protection authority) and residents.
9. **Transparency.** Put a notice at the front desk saying packages are recorded with a photo, what for and for how long it is kept.
10. **No real data in the repository.** The repository is public. Never commit `.env*`, passwords, keys, exported spreadsheets, photos or resident data. Test data is always made up.

## Where this shows up in the code
- 30-day cleanup: `supabase/limpeza.sql`.
- Access by role and by condominium: `supabase/schema.sql` (RLS).
- Private photos, JPEG only up to 3 MB: `supabase/schema.sql`.
- Security headers: `public/_headers`.
