"use client";

import { useEffect, useState } from 'react';
import { getContract } from '../utils/contract';
import { ethers } from 'ethers';

export default function Home() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [buyingId, setBuyingId] = useState(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const contract = await getContract();
      const totalEvents = await contract.getTotalEvents();
      
      const eventsList = [];
      for (let i = 0; i < totalEvents; i++) {
        const evt = await contract.events(i);
        eventsList.push({
          id: evt.id.toString(),
          title: evt.title,
          description: evt.description,
          date: evt.date,
          ticketPrice: evt.ticketPrice,
          totalTickets: evt.totalTickets.toString(),
          ticketsSold: evt.ticketsSold.toString(),
          organizer: evt.organizer,
          isActive: evt.isActive
        });
      }
      setEvents(eventsList.reverse()); // newest first
    } catch (error) {
      console.error("Error fetching events:", error);
    } finally {
      setLoading(false);
    }
  };

  const buyTicket = async (eventId, price) => {
    try {
      setBuyingId(eventId);
      const contract = await getContract(true); // requires signer
      const tx = await contract.buyTicket(eventId, { value: price });
      await tx.wait(); // wait for block confirmation
      alert("Ticket purchased successfully!");
      fetchEvents(); // refresh list
    } catch (error) {
      console.error("Error buying ticket:", error);
      alert("Failed to buy ticket: " + (error.reason || error.message));
    } finally {
      setBuyingId(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title text-gradient">Discover Web3 Events</h1>
        <p className="page-subtitle">Buy and transfer tickets completely decentralized.</p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', marginTop: '3rem', color: 'var(--text-muted)' }}>
          Loading events...
        </div>
      ) : events.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center' }}>
          <h3>No events found</h3>
          <p style={{ color: 'var(--text-muted)' }}>Be the first to create one!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
          {events.map((evt) => (
            <div key={evt.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3 style={{ fontSize: '1.4rem' }}>{evt.title}</h3>
                {!evt.isActive ? (
                  <span style={{ background: 'rgba(236,72,153,0.2)', color: '#ec4899', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.8rem' }}>Ended</span>
                ) : Number(evt.ticketsSold) >= Number(evt.totalTickets) ? (
                  <span style={{ background: 'rgba(255,255,255,0.1)', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.8rem' }}>Sold Out</span>
                ) : (
                  <span style={{ background: 'rgba(99,102,241,0.2)', color: '#6366f1', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.8rem' }}>Active</span>
                )}
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', minHeight: '3rem' }}>{evt.description}</p>
              
              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Date:</span>
                  <span>{evt.date}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Price:</span>
                  <span style={{ fontWeight: '600', color: 'var(--primary-color)' }}>{ethers.formatEther(evt.ticketPrice)} ETH</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Available:</span>
                  <span>{evt.totalTickets - evt.ticketsSold} / {evt.totalTickets}</span>
                </div>
              </div>

              <div style={{ marginTop: 'auto', paddingTop: '1rem' }}>
                <button 
                  className={`btn ${evt.isActive && Number(evt.ticketsSold) < Number(evt.totalTickets) ? 'btn-primary' : 'btn-outline'}`}
                  style={{ width: '100%' }}
                  disabled={!evt.isActive || Number(evt.ticketsSold) >= Number(evt.totalTickets) || buyingId === evt.id}
                  onClick={() => buyTicket(evt.id, evt.ticketPrice)}
                >
                  {buyingId === evt.id ? 'Processing...' : 'Buy Ticket'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
