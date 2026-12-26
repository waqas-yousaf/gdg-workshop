import React, { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { ScenarioProps } from '../types/lab';

interface InvoiceRecord {
  id: string;
  owner: string;
  company: string;
  amount: string;
  status: string;
  notes: string;
}

const INVOICES: Record<string, InvoiceRecord> = {
  '101': {
    id: '101',
    owner: 'Ali (You)',
    company: 'Lahore Civic Studio',
    amount: '$1,250.00',
    status: 'Paid',
    notes: 'Q1 Web Accessibility Audit',
  },
  '102': {
    id: '102',
    owner: 'Sara (Another Customer)',
    company: "Sara's Company",
    amount: '$14,500.00',
    status: 'Confidential — Pending Wire',
    notes: 'Enterprise M&A Legal Retainer & Tax ID: 99-40218',
  },
};

export const IdorScenario: React.FC<ScenarioProps> = ({
  mode,
  resetSignal,
}) => {
  const [invoiceId, setInvoiceId] = useState('101');
  const [requestedId, setRequestedId] = useState('101');

  useEffect(() => {
    setInvoiceId('101');
    setRequestedId('101');
  }, [resetSignal, mode]);

  const isVulnerable = mode === 'vulnerable';
  const record = INVOICES[requestedId];
  const isUnauthorizedAccess = requestedId !== '101';

  const handleFetch = (targetId: string) => {
    const clean = targetId.trim() || '101';
    setInvoiceId(clean);
    setRequestedId(clean);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <article className="card">
        <div className="card-header">
          <h3 className="card-title">
            <Icon name="lock" size={20} />
            My Invoices — Logged in as Ali (user_id: 1)
          </h3>
          <span className="status-pill is-neutral">Session: Ali</span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleFetch(invoiceId);
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexWrap: 'wrap',
            padding: '16px',
            backgroundColor: 'var(--color-paper)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '14px',
              fontWeight: 700,
              padding: '6px 10px',
              backgroundColor: 'var(--color-surface-subtle)',
              borderRadius: '4px',
            }}
          >
            GET /api/invoices/
          </span>
          <input
            type="text"
            aria-label="Invoice ID"
            className="input-mono"
            value={invoiceId}
            onChange={(e) => setInvoiceId(e.target.value)}
            style={{ width: '96px' }}
          />
          <button type="submit" className="btn btn-primary">
            Send Request
          </button>
          <button
            type="button"
            className={`btn ${
              isVulnerable ? 'btn-vulnerable' : 'btn-secured'
            }`}
            onClick={() => handleFetch('102')}
          >
            Try ID: 102
          </button>
          {requestedId !== '101' && (
            <button
              type="button"
              className="btn"
              onClick={() => handleFetch('101')}
            >
              Back to 101
            </button>
          )}
        </form>

        {isUnauthorizedAccess ? (
          isVulnerable ? (
            <div className="alert-banner is-vulnerable" role="alert">
              <Icon name="shield-alert" size={22} />
              <div style={{ width: '100%' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '8px',
                  }}
                >
                  <strong>HTTP 200 OK — Broken Access Control (IDOR)</strong>
                  <span style={{ fontFamily: 'var(--font-mono)' }}>
                    /api/invoices/{requestedId}
                  </span>
                </div>
                {record ? (
                  <div
                    style={{
                      marginTop: '12px',
                      padding: '16px',
                      backgroundColor: 'var(--color-card)',
                      border: '1px solid var(--color-vulnerable-border)',
                      borderRadius: 'var(--radius-md)',
                    }}
                  >
                    <div style={{ fontSize: '18px', fontWeight: 700 }}>
                      {record.company} — {record.amount}
                    </div>
                    <div style={{ marginTop: '4px', fontSize: '15px' }}>
                      Owner: <strong>{record.owner}</strong> · Status:{' '}
                      {record.status}
                    </div>
                    <div
                      style={{
                        marginTop: '4px',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '14px',
                      }}
                    >
                      {record.notes}
                    </div>
                  </div>
                ) : (
                  <p style={{ marginTop: '8px' }}>
                    Record #{requestedId} not found in mock database.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="alert-banner is-secured" role="status">
              <Icon name="shield-check" size={22} />
              <div>
                <strong>
                  HTTP 403 Forbidden / 404 Not Found — Ownership Enforced
                </strong>
                <p style={{ marginTop: '4px', fontSize: '15px' }}>
                  Backend queried <code>currentUser.invoices()</code> scoped to
                  Ali (user_id: 1). Invoice #{requestedId} belongs to another
                  tenant and was blocked.
                </p>
              </div>
            </div>
          )
        ) : (
          <div
            style={{
              padding: '16px',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-card)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '8px',
              }}
            >
              <strong style={{ fontSize: '18px' }}>
                Invoice #101 — {INVOICES['101'].company}
              </strong>
              <span className="status-pill is-secured">200 OK · Owner: Ali</span>
            </div>
            <div style={{ marginTop: '8px', fontSize: '16px' }}>
              Amount: <strong>{INVOICES['101'].amount}</strong> ·{' '}
              {INVOICES['101'].notes}
            </div>
          </div>
        )}
      </article>
    </div>
  );
};
