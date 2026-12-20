# Vibh-Anu CRM

A Role-Based Customer Relationship Management (CRM) System designed to streamline lead verification, audio recording management, lead allocation, and sales operations.

## Overview

Vibh-Anu CRM provides a centralized platform for managing customer leads across different departments. It implements role-based workflows that allow Vigilance, Support/Admin, and Sales teams to manage leads and access relevant information.

The system includes an audio upload and playback workflow that allows verified lead recordings to be uploaded by the Vigilance department and accessed by assigned Sales representatives.

## Key Features

- **Role-Based Access:** Separate workflows for Vigilance, Support/Admin, and Sales users.
- **Lead Management:** Manage and track customer leads through different stages.
- **Lead Verification:** Verify or reject leads through the Vigilance department.
- **Audio Upload:** Upload genuine customer audio recordings in supported formats, including AAC.
- **Audio Storage:** Store original audio recordings associated with their respective leads.
- **Lead Allocation:** Assign verified leads to designated Sales representatives.
- **Audio Playback:** Allow assigned Sales users to access and play uploaded recordings.
- **Audio Processing:** WAV transcoding for browser-compatible playback when required.
- **API Integration:** Backend APIs for lead management, allocation, and audio operations.

## Application Workflow

```text
Vigilance Department
        |
        v
   Lead Verification
        |
        v
    Audio Upload
        |
        v
   Audio Storage
        |
        v
 Support/Admin Department
        |
        v
    Lead Allocation
        |
        v
   Sales Department
        |
        v
   Assigned Leads
        |
        v
    Audio Playback
```

## Technology Stack

- **Frontend:** [Add actual frontend technologies]
- **Backend:** [Add actual backend framework]
- **Database:** [Add actual database]
- **Audio Processing:** FFmpeg
- **API Testing:** Swagger / OpenAPI
- **Version Control:** Git & GitHub

## Audio Workflow

1. Vigilance verifies a customer lead.
2. The original audio recording is uploaded against the verified lead.
3. The backend validates and stores the audio.
4. Support/Admin allocates the lead to a Sales representative.
5. The assigned Sales representative accesses the lead.
6. The Sales department plays the associated audio recording.

## Testing & Verification

The following workflow has been tested:

- Successful AAC audio upload.
- Original audio file preservation.
- Lead allocation to a Sales representative.
- Lead visibility in Sales Assigned Leads.
- Audio playback through browser-compatible WAV processing.

## Getting Started

Clone the repository:

```bash
git clone https://github.com/Deepali123verma/Vibh-anu-CRM.git
cd Vibh-anu-CRM
```

Follow the backend and frontend setup instructions according to the respective project directories.

Configure the required environment variables locally before starting the application.

## Security & Privacy

- Environment variables and credentials should not be committed.
- Customer recordings and sensitive customer information should remain private.
- Access to lead information and audio recordings should follow role-based permissions.

## Author

**Deepali Verma**

GitHub: [Deepali123verma](https://github.com/Deepali123verma)
