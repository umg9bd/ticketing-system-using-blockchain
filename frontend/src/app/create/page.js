"use client";

import { useState } from 'react';
import { getContract } from '../../utils/contract';
import { ethers } from 'ethers';
import { useRouter } from 'next/navigation';

export default function CreateEvent() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    ticketPrice: '',
    totalTickets: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const contract = await getContract(true);
      
      const priceInWei = ethers.parseEther(formData.ticketPrice.toString());
      
      const tx = await contract.createEvent(
        formData.title,
        formData.description,
        formData.date,
        priceInWei,
        formData.totalTickets
      );
      
      await tx.wait();
      alert("Event created successfully!");
      router.push('/');
    } catch (error) {
      console.error("Creation error:", error);
      alert("Failed to create event: " + (error.reason || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="page-header" style={{ textAlign: 'center' }}>
        <h1 className="page-title text-gradient">Create Event</h1>
        <p className="page-subtitle">Host your own web3 event and sell tickets.</p>
      </div>

      <div className="glass-card">
        <form onSubmit={handleCreateEvent}>
          <div className="form-group">
            <label className="form-label">Event Title</label>
            <input 
              className="form-input" 
              name="title"
              value={formData.title} 
              onChange={handleChange} 
              placeholder="e.g. ETH Global Hackathon"
              required 
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea 
              className="form-input" 
              name="description"
              value={formData.description} 
              onChange={handleChange} 
              placeholder="Tell us about the event..."
              rows={4}
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Event Date & Time</label>
            <input 
              className="form-input" 
              type="datetime-local" 
              name="date"
              value={formData.date} 
              onChange={handleChange} 
              required 
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div className="form-group">
              <label className="form-label">Ticket Price (ETH)</label>
              <input 
                className="form-input" 
                type="number" 
                step="0.0001"
                min="0"
                name="ticketPrice"
                value={formData.ticketPrice} 
                onChange={handleChange} 
                placeholder="0.05"
                required 
              />
            </div>
            <div className="form-group">
              <label className="form-label">Total Tickets</label>
              <input 
                className="form-input" 
                type="number" 
                min="1"
                name="totalTickets"
                value={formData.totalTickets} 
                onChange={handleChange} 
                placeholder="100"
                required 
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', marginTop: '1rem' }}
            disabled={loading}
          >
            {loading ? "Creating on Blockchain..." : "Create Event"}
          </button>
        </form>
      </div>
    </div>
  );
}
