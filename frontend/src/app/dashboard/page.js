"use client";

import { useEffect, useState } from 'react';
import { getContract, getProvider } from '../../utils/contract';
import { ethers } from 'ethers';

export default function Dashboard() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [transferringId, setTransferringId] = useState(null);
  const [transferAddresses, setTransferAddresses] = useState({});
  const [account, setAccount] = useState(null);

  useEffect(() => {
    checkWalletAndFetch();
  }, []);

  const checkWalletAndFetch = async () => {
    if (typeof window !== 'undefined' && window.ethereum) {
      const accounts = await window.ethereum.request({ method: 'eth_accounts' });
      if (accounts.length > 0) {
        setAccount(accounts[0]);
        fetchMyTickets(accounts[0]);
      } else {
        setLoading(false);
      }
    }
  };

  const fetchMyTickets = async (userAddress) => {
    try {
      const contract = await getContract();
      const ticketIds = await contract.getUserTickets(userAddress);
      
      const ticketsList = [];
      const seenTicketIds = new Set();

      for (let i = 0; i < ticketIds.length; i++) {
        const ticketId = ticketIds[i];
        
        // Prevent duplicates caused by circular transfers back to the same person
        if (seenTicketIds.has(ticketId.toString())) continue;
        seenTicketIds.add(ticketId.toString());

        const ticketDetails = await contract.getTicketDetails(ticketId);
        
        // Skip tickets that were transferred away (current owner check)
        if (ticketDetails.owner.toLowerCase() !== userAddress.toLowerCase()) {
          continue;
        }

        const eventDetails = await contract.events(ticketDetails.eventId);

        ticketsList.push({
          ticketId: ticketId.toString(),
          eventId: eventDetails.id.toString(),
          eventTitle: eventDetails.title,
          eventDate: eventDetails.date,
          purchaseTime: new Date(Number(ticketDetails.purchaseTime) * 1000).toLocaleString(),
          isUsed: ticketDetails.isUsed
        });
      }
      setTickets(ticketsList.reverse());
    } catch (error) {
      console.error("Error fetching tickets:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddressChange = (ticketId, value) => {
    setTransferAddresses(prev => ({ ...prev, [ticketId]: value }));
  };

  const handleTransfer = async (ticketId) => {
    const address = transferAddresses[ticketId];
    
    if (!address || !ethers.isAddress(address)) {
      alert("Invalid Ethereum address");
      return;
    }
    
    // UI Validation to prevent transferring to yourself
    if (address.toLowerCase() === account.toLowerCase()) {
      alert("You cannot transfer a ticket to yourself!");
      return;
    }

    try {
      setTransferringId(ticketId);
      const contract = await getContract(true);
      const tx = await contract.transferTicket(ticketId, address);
      await tx.wait();
      alert("Ticket transferred successfully!");
      setTransferAddresses(prev => ({ ...prev, [ticketId]: '' }));
      fetchMyTickets(account);
    } catch (error) {
      console.error("Transfer error:", error);
      alert("Failed to transfer ticket: " + (error.reason || error.message));
    } finally {
      setTransferringId(null);
    }
  };

  if (!account) {
    return (
      <div className="glass-card" style={{ textAlign: 'center', marginTop: '3rem' }}>
        <h3>Please Connect Your Wallet</h3>
        <p style={{ color: 'var(--text-muted)' }}>You need to connect MetaMask to view your tickets.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title text-gradient">My Tickets</h1>
        <p className="page-subtitle">View and transfer your purchased event tickets.</p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', marginTop: '3rem', color: 'var(--text-muted)' }}>
          Loading your tickets...
        </div>
      ) : tickets.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center' }}>
          <h3>No Tickets Found</h3>
          <p style={{ color: 'var(--text-muted)' }}>You haven't purchased any tickets yet.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '2rem' }}>
          {tickets.map((ticket) => (
            <div key={ticket.ticketId} className="glass-card" style={{ position: 'relative', overflow: 'hidden' }}>
              <div style={{ 
                position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', 
                background: ticket.isUsed ? 'var(--text-muted)' : 'linear-gradient(to bottom, var(--primary-color), var(--secondary-color))' 
              }}></div>
              
              <div style={{ paddingLeft: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h3 style={{ fontSize: '1.2rem', margin: 0 }}>Ticket #{ticket.ticketId}</h3>
                  {ticket.isUsed ? (
                    <span style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.1)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>Used</span>
                  ) : (
                    <span style={{ fontSize: '0.8rem', background: 'rgba(99, 102, 241, 0.2)', color: '#6366f1', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>Valid</span>
                  )}
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <p style={{ fontWeight: '600', fontSize: '1.4rem', margin: '0 0 0.5rem 0' }}>{ticket.eventTitle}</p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>{ticket.eventDate}</p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: '0.5rem 0 0 0' }}>Purchased: {ticket.purchaseTime}</p>
                </div>

                {!ticket.isUsed && (
                  <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '1rem' }}>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Transfer Ticket</p>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input 
                        type="text" 
                        placeholder="0x... address" 
                        className="form-input"
                        style={{ padding: '0.5rem', fontSize: '0.8rem', marginBottom: 0 }}
                        value={transferAddresses[ticket.ticketId] || ''}
                        onChange={(e) => handleAddressChange(ticket.ticketId, e.target.value)}
                      />
                      <button 
                        className="btn btn-outline"
                        style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}
                        disabled={transferringId === ticket.ticketId || !transferAddresses[ticket.ticketId]}
                        onClick={() => handleTransfer(ticket.ticketId)}
                      >
                        {transferringId === ticket.ticketId ? "..." : "Send"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
