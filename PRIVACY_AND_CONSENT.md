# Privacy & Consent Principles

- **Zero Real Patient Data**: All profiles in V1.0 Demo are fictional synthetic records.
- **Explicit Family Access**: Family links require explicit `accessGranted` flag in `patient_relationships`.
- **Lab Privacy Minimization**: Dental laboratories receive `patientCode`, teeth (FDI), restoration type, shade, and STL file metadata only.
- **Public Map Safety**: No patient locations or medical records ever appear on `/map`.
- **Medical Imaging Consent**: Photos default to `consentForSharing: false` and cannot be published without explicit consent.
- **Marketing Consent**: CRM leads and Patient 360 include opt-in/opt-out marketing preferences.
- **Data Export Request**: Patients can submit a data export request from `/account` (simulated workflow in Demo).
- **AI Safeguard**: No identifiable medical records are sent to external AI services.
