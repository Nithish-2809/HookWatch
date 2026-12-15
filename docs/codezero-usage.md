# My Experience with CodeZero

While developing HookWatch, I used CodeZero alongside my regular development workflow to review my code, identify potential issues and improve the application.

Rather than accepting every suggestion, I evaluated whether each change was necessary for the project and made decisions based on the MVP requirements and the available time.

## Activity 1 — Reviewing Database Models

**Date:** 15 December 2026  


After creating the three Mongoose models (`User`, `WebhookEndpoint` and `WebhookRequest`), I asked CodeZero to review their structure, relationships, indexes, validations and potential security issues.

### What CodeZero suggested

CodeZero went through all three model files and identified a few areas for improvement:

- Missing email format validation.
- Missing length restrictions on the user's name.
- Missing validation for supported HTTP methods.
- Password hashing and password strength validation.
- Secure generation of webhook tokens.
- Request payload size restrictions.
- Automatic deletion of older webhook requests using a TTL index.

### My approach

I found the suggestions regarding email validation, name length and HTTP method validation useful and decided to include them in the schemas.

Password hashing, secure token generation and payload size restrictions were already part of my implementation plan. I decided to handle them in the respective controllers and middleware instead of adding unnecessary logic to the models.

I also decided not to implement automatic request deletion using a TTL index at this stage, since retaining request history is part of the application's functionality.

### What I learned

This review helped me identify some missing validations early in development. It also reinforced the importance of evaluating AI-generated suggestions instead of accepting every recommendation blindly.

### Verification

The selected schema changes will be verified by testing invalid email addresses and unsupported HTTP methods.

### Screenshot

![CodeZero database model review](screenshots/01-schema-review.png)