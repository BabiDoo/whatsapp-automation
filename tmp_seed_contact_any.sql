INSERT INTO contacts (id, name, phone, "normalizedPhone", "isActive", "createdAt", "updatedAt")
VALUES ('test-contact-id-1', 'Contato Teste', '5511999999999', '5511999999999', true, now(), now())
ON CONFLICT ("normalizedPhone") DO UPDATE SET "isActive" = true;

INSERT INTO list_contacts (id, "listId", "contactId", "createdAt")
SELECT gen_random_uuid(), id, 'test-contact-id-1', now()
FROM contact_lists
LIMIT 1
ON CONFLICT ("listId", "contactId") DO NOTHING;
