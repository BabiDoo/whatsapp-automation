-- Ensure a contact exists
INSERT INTO contacts (id, name, phone, "normalizedPhone", "isActive", "createdAt", "updatedAt")
VALUES ('test-contact-id-1', 'Contato Teste', '5511999999999', '5511999999999', true, now(), now())
ON CONFLICT ("normalizedPhone") DO UPDATE SET "isActive" = true;

-- Link to the list "Clientes VIP" (6bc5d366-92a1-4b58-80c0-440acec685e6)
INSERT INTO list_contacts (id, "listId", "contactId", "createdAt")
SELECT gen_random_uuid(), '6bc5d366-92a1-4b58-80c0-440acec685e6', id, now()
FROM contacts WHERE "normalizedPhone" = '5511999999999'
ON CONFLICT ("listId", "contactId") DO NOTHING;
