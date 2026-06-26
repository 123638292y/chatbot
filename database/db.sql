/*
============================================================================
COMPLÉMENT DE BASE DE DONNÉES ERP CASHMARKET (SQL SERVER)
Cibles : Taxes, Variantes, Contacts, Ventes (Commandes/BL/Devis) et Lettrage
============================================================================
*/

-- 1. MODULE : TAXES ET RÉFÉRENTIELS
----------------------------------------------------------------------------
IF OBJECT_ID('[dbo].[tax_classes]', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[tax_classes] (
        [id] INT IDENTITY(1,1) NOT NULL,
        [class_lab] VARCHAR(20) NOT NULL CONSTRAINT DF_tax_classes_lab DEFAULT '',
        CONSTRAINT [PK_tax_classes] PRIMARY KEY CLUSTERED ([id])
    );
END
GO

IF OBJECT_ID('[dbo].[taxes]', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[taxes] (
        [id] INT IDENTITY(1,1) NOT NULL,
        [tax_name] VARCHAR(20) NOT NULL CONSTRAINT DF_taxes_name DEFAULT '',
        [tax_type_code] VARCHAR(4) NOT NULL CONSTRAINT DF_taxes_type DEFAULT '',
        CONSTRAINT [PK_taxes] PRIMARY KEY CLUSTERED ([id])
    );
END
GO

IF OBJECT_ID('[dbo].[tax_rates]', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[tax_rates] (
        [id] INT IDENTITY(1,1) NOT NULL,
        [id_tax] INT NOT NULL DEFAULT 0,
        [id_taxclass] INT NOT NULL DEFAULT 0,
        [tax_rate] DECIMAL(24,6) NOT NULL CONSTRAINT DF_tax_rates_val DEFAULT 0,
        CONSTRAINT [PK_tax_rates] PRIMARY KEY CLUSTERED ([id])
    );
    CREATE INDEX [IX_tax_rates_lookup] ON [dbo].[tax_rates] ([id_tax], [id_taxclass]);
END
GO

IF OBJECT_ID('[dbo].[couleurs]', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[couleurs] (
        [id] INT IDENTITY(1,1) NOT NULL,
        [cod_couleur] VARCHAR(2) NOT NULL,
        [lib_couleur] VARCHAR(20) NOT NULL CONSTRAINT DF_couleur_lib DEFAULT '',
        CONSTRAINT [PK_couleurs] PRIMARY KEY CLUSTERED ([id]),
        CONSTRAINT [UK_cod_couleur] UNIQUE ([cod_couleur])
    );
END
GO

IF OBJECT_ID('[dbo].[tailles]', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[tailles] (
        [id] INT IDENTITY(1,1) NOT NULL,
        [cod_taille] VARCHAR(7) NOT NULL CONSTRAINT DF_taille_cod DEFAULT '',
        [groupe] VARCHAR(50) NOT NULL CONSTRAINT DF_taille_grp DEFAULT '0',
        CONSTRAINT [PK_tailles] PRIMARY KEY CLUSTERED ([id])
    );
END
GO

-- 2. MODULE : VARIANTES PRODUITS
----------------------------------------------------------------------------
IF OBJECT_ID('[dbo].[prd_variants]', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[prd_variants] (
        [id] BIGINT IDENTITY(1,1) NOT NULL,
        [sy_uk] BIGINT NOT NULL,
        [sy_uk_prd] BIGINT NOT NULL DEFAULT 0,
        [code] VARCHAR(20) NOT NULL CONSTRAINT DF_variant_code DEFAULT '',
        CONSTRAINT [PK_prd_variants] PRIMARY KEY CLUSTERED ([id]),
        CONSTRAINT [UK_sy_uk_variants] UNIQUE ([sy_uk])
    );
    CREATE INDEX [IX_variants_prd] ON [dbo].[prd_variants] ([sy_uk_prd]);
END
GO

IF OBJECT_ID('[dbo].[variant_values]', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[variant_values] (
        [id] INT IDENTITY(1,1) NOT NULL,
        [var_key] INT NOT NULL DEFAULT 0,
        [id_var] TINYINT NOT NULL DEFAULT 0,
        [code_var] VARCHAR(10) NOT NULL DEFAULT '',
        [description] VARCHAR(100) NOT NULL DEFAULT '',
        CONSTRAINT [PK_variant_values] PRIMARY KEY CLUSTERED ([id])
    );
END
GO

-- 3. MODULE : CONTACTS
----------------------------------------------------------------------------
IF OBJECT_ID('[dbo].[contacts]', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[contacts] (
        [id] BIGINT IDENTITY(1,1) NOT NULL,
        [id_clt] INT NOT NULL DEFAULT 0,
        [nom] VARCHAR(32) NOT NULL DEFAULT '',
        [tel] VARCHAR(20) NOT NULL DEFAULT '',
        [mail] VARCHAR(50) NOT NULL DEFAULT '',
        CONSTRAINT [PK_contacts] PRIMARY KEY CLUSTERED ([id])
    );
    CREATE INDEX [IX_contacts_clt] ON [dbo].[contacts] ([id_clt]);
END
GO

-- 4. MODULE : DOCUMENTS DE VENTE (ORDERS, DELIVERY, QUOTATIONS)
----------------------------------------------------------------------------

-- Taxes par facture (Détail)
IF OBJECT_ID('[dbo].[invoices_tax]', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[invoices_tax] (
        [id] BIGINT IDENTITY(1,1) NOT NULL,
        [id_doc] INT NOT NULL DEFAULT 0,
        [tax_rate] DECIMAL(24,6) NOT NULL DEFAULT 0,
        [tax_amount] DECIMAL(24,6) NOT NULL DEFAULT 0,
        CONSTRAINT [PK_invoices_tax] PRIMARY KEY CLUSTERED ([id])
    );
    CREATE INDEX [IX_inv_tax_doc] ON [dbo].[invoices_tax] ([id_doc]);
END
GO

-- Commandes
IF OBJECT_ID('[dbo].[orders]', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[orders] (
        [id] INT IDENTITY(1,1) NOT NULL,
        [id_clt] INT NOT NULL DEFAULT 0,
        [no_doc] VARCHAR(16) NOT NULL,
        [dat_doc] DATE NULL,
        [tot_ttc] DECIMAL(24,6) NOT NULL DEFAULT 0,
        CONSTRAINT [PK_orders] PRIMARY KEY CLUSTERED ([id]),
        CONSTRAINT [UK_no_doc_ord] UNIQUE ([no_doc])
    );
END
GO

IF OBJECT_ID('[dbo].[orders_details]', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[orders_details] (
        [id] BIGINT IDENTITY(1,1) NOT NULL,
        [id_doc] INT NOT NULL DEFAULT 0,
        [id_prd] INT NOT NULL DEFAULT 0,
        [qte] DECIMAL(24,6) NOT NULL DEFAULT 0,
        CONSTRAINT [PK_orders_details] PRIMARY KEY CLUSTERED ([id])
    );
    CREATE INDEX [IX_ord_det_doc] ON [dbo].[orders_details] ([id_doc]);
END
GO

-- Bons de Livraison (Delivery)
IF OBJECT_ID('[dbo].[delivery]', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[delivery] (
        [id] INT IDENTITY(1,1) NOT NULL,
        [id_clt] INT NOT NULL DEFAULT 0,
        [no_doc] VARCHAR(16) NULL,
        [dat_doc] DATE NULL,
        [tot_ttc] DECIMAL(24,6) NOT NULL DEFAULT 0,
        CONSTRAINT [PK_delivery] PRIMARY KEY CLUSTERED ([id]),
        CONSTRAINT [UK_no_doc_del] UNIQUE ([no_doc])
    );
END
GO

IF OBJECT_ID('[dbo].[delivery_details]', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[delivery_details] (
        [id] BIGINT IDENTITY(1,1) NOT NULL,
        [id_doc] INT NOT NULL DEFAULT 0,
        [id_prd] INT NOT NULL DEFAULT 0,
        [qte] DECIMAL(24,6) NOT NULL DEFAULT 0,
        CONSTRAINT [PK_delivery_details] PRIMARY KEY CLUSTERED ([id])
    );
    CREATE INDEX [IX_del_det_doc] ON [dbo].[delivery_details] ([id_doc]);
END
GO

-- Devis (Quotations)
IF OBJECT_ID('[dbo].[quotations]', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[quotations] (
        [id] INT IDENTITY(1,1) NOT NULL,
        [id_clt] INT NOT NULL DEFAULT 0,
        [no_doc] VARCHAR(16) NOT NULL,
        [dat_doc] DATE NULL,
        [tot_ttc] DECIMAL(24,6) NOT NULL DEFAULT 0,
        CONSTRAINT [PK_quotations] PRIMARY KEY CLUSTERED ([id]),
        CONSTRAINT [UK_no_doc_quo] UNIQUE ([no_doc])
    );
END
GO

IF OBJECT_ID('[dbo].[quotations_details]', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[quotations_details] (
        [id] BIGINT IDENTITY(1,1) NOT NULL,
        [id_doc] INT NOT NULL DEFAULT 0,
        [id_prd] INT NOT NULL DEFAULT 0,
        [qte] DECIMAL(24,6) NOT NULL DEFAULT 0,
        CONSTRAINT [PK_quotations_details] PRIMARY KEY CLUSTERED ([id])
    );
    CREATE INDEX [IX_quo_det_doc] ON [dbo].[quotations_details] ([id_doc]);
END
GO

-- 5. MODULE : RÈGLEMENTS (LETTRAGE)
----------------------------------------------------------------------------
IF OBJECT_ID('[dbo].[invoices_payments]', 'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[invoices_payments] (
        [id] INT IDENTITY(1,1) NOT NULL,
        [id_payment] INT NOT NULL DEFAULT 0,
        [id_invoice] INT NOT NULL DEFAULT 0,
        [amount_allocated] DECIMAL(24,6) NOT NULL DEFAULT 0,
        CONSTRAINT [PK_invoices_payments] PRIMARY KEY CLUSTERED ([id])
    );
    CREATE INDEX [IX_pay_alloc_inv] ON [dbo].[invoices_payments] ([id_invoice]);
    CREATE INDEX [IX_pay_alloc_pay] ON [dbo].[invoices_payments] ([id_payment]);
END
GO