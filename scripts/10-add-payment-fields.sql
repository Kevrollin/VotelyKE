-- Add payment tracking fields to votes table for M-Pesa integration
-- This script prepares the database for payment tracking

ALTER TABLE votes 
ADD COLUMN IF NOT EXISTS payment_amount DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS payment_status VARCHAR(20) DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS transaction_id VARCHAR(100),
ADD COLUMN IF NOT EXISTS checkout_request_id VARCHAR(100),
ADD COLUMN IF NOT EXISTS payment_phone VARCHAR(15),
ADD COLUMN IF NOT EXISTS payment_completed_at TIMESTAMP;

-- Create index for payment lookups
CREATE INDEX IF NOT EXISTS idx_votes_transaction_id ON votes(transaction_id);
CREATE INDEX IF NOT EXISTS idx_votes_checkout_request_id ON votes(checkout_request_id);
CREATE INDEX IF NOT EXISTS idx_votes_payment_status ON votes(payment_status);

-- Add payment status enum constraint
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'votes_payment_status_check') THEN
        ALTER TABLE votes 
        ADD CONSTRAINT votes_payment_status_check 
        CHECK (payment_status IN ('pending', 'completed', 'failed', 'cancelled'));
    END IF;
END $$;

COMMENT ON COLUMN votes.payment_amount IS 'Amount paid for votes in KSH';
COMMENT ON COLUMN votes.payment_status IS 'Status of M-Pesa payment';
COMMENT ON COLUMN votes.transaction_id IS 'M-Pesa transaction ID';
COMMENT ON COLUMN votes.checkout_request_id IS 'M-Pesa STK Push checkout request ID';
COMMENT ON COLUMN votes.payment_phone IS 'Phone number used for payment';
COMMENT ON COLUMN votes.payment_completed_at IS 'Timestamp when payment was completed';
