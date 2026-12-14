const EventEmitter = require('events');
const logger = require('./logger');

class FindoraEventBus extends EventEmitter {}

const eventBus = new FindoraEventBus();

// Listeners for domain events across the campus workflow
eventBus.on('item:reported', (payload) => {
  logger.info('Event: New item report published', {
    event: 'item:reported',
    itemId: payload.itemId,
    type: payload.type,
    category: payload.category,
  });
});

eventBus.on('claim:submitted', (payload) => {
  logger.info('Event: Ownership claim submitted', {
    event: 'claim:submitted',
    claimId: payload.claimId,
    itemId: payload.itemId,
  });
});

eventBus.on('claim:reviewed', (payload) => {
  logger.info('Event: Claim reviewed by moderator', {
    event: 'claim:reviewed',
    claimId: payload.claimId,
    decision: payload.status,
  });
});

eventBus.on('item:resolved', (payload) => {
  logger.info('Event: Item handover completed and resolved', {
    event: 'item:resolved',
    itemId: payload.itemId,
  });
});

module.exports = eventBus;
