# 020 Check files instead of trusting the reply

Status: accepted

## Context

A user asked for a file on her Desktop and was told it was made, but it was not there. Two causes gave the same result. In Docker, goose accepted `C:\Users\...\hello.py` as a plain file name and reported success. A small model can also say a file is made without calling any tool.

## Decision

Toyrag compares the work folder before and after each reply. Changed files show under the reply with a download link. A claim with no changed file shows a warning. Paths the app cannot reach are changed to the work folder before the message goes to the engine, and a notice says so.

Older chats are searched only when the message asks about the past. The model used to receive old replies in new chats and repeat them.

## Consequences

- The file list comes from the disk, not from the model.
- A work folder over 20,000 files is not compared, so no list shows.
- A file changed by another program during the reply shows in the list too.
- The claim check is a word pattern in Arabic and English, so unusual wording can pass without a warning.
