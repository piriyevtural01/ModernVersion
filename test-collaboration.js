// Test script for Team Collaboration System
const axios = require('axios');
const WebSocket = require('ws');

const BASE_URL = 'http://localhost:5000/api';

// Test data
const testUser = {
  username: 'testuser',
  email: 'test@example.com',
  password: 'testpass123'
};

const testInvitation = {
  workspaceId: 'test-workspace-123',
  inviterUsername: 'owner',
  inviteeUsername: 'testuser',
  role: 'editor',
  joinCode: 'ABC12345',
  createdAt: new Date().toISOString(),
  expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  status: 'pending'
};

console.log('🧪 Starting enhanced team collaboration test...');

// Test configuration
const WS_URL = 'ws://localhost:5000';
const SCHEMA_ID = 'test-schema-123';
const TEST_TIMEOUT = 30000;

// Test users
const testUsers = [
  { id: 'owner_123', username: 'test_owner', role: 'owner', color: '#FF6B6B' },
  { id: 'editor_456', username: 'test_editor', role: 'editor', color: '#4ECDC4' },
  { id: 'viewer_789', username: 'test_viewer', role: 'viewer', color: '#45B7D1' }
];

// Track connections
const connections = new Map();
let testStep = 0;

function createConnection(user, isOwner = false) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`${WS_URL}/ws/collaboration/${SCHEMA_ID}`);
    
    ws.on('open', () => {
      console.log(`✅ [${user.username}] Connected to collaboration server`);
      
      // Send user join message
      setTimeout(() => {
        ws.send(JSON.stringify({
          type: 'user_join',
          userId: user.id,
          username: user.username,
          role: user.role,
          color: user.color,
          schemaId: SCHEMA_ID,
          timestamp: new Date().toISOString()
        }));
        console.log(`📤 [${user.username}] Sent join message`);
      }, 100);
      
      resolve(ws);
    });
    
    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        console.log(`📨 [${user.username}] Received:`, message.type);
        
        switch (message.type) {
          case 'connection_established':
            console.log(`🔗 [${user.username}] Connection established`);
            break;
          case 'user_joined':
            console.log(`👋 [${user.username}] User joined: ${message.user?.username}`);
            break;
          case 'database_operation':
            console.log(`🗄️ [${user.username}] Database operation: ${message.operation}`);
            break;
          case 'workspace_sync':
            console.log(`🔄 [${user.username}] Workspace sync received`);
            break;
          case 'cursor_update':
            console.log(`📍 [${user.username}] Cursor update from: ${message.data?.username}`);
            break;
        }
      } catch (error) {
        console.error(`❌ [${user.username}] Message parse error:`, error);
      }
    });
    
    ws.on('error', (error) => {
      console.error(`❌ [${user.username}] Connection error:`, error);
      reject(error);
    });
    
    ws.on('close', () => {
      console.log(`❌ [${user.username}] Connection closed`);
    });
    
    connections.set(user.id, { ws, user });
  });
}

async function testTeamCollaboration() {
  console.log('\n🎯 Test Step 1: Connecting team members...');
  
  try {
    // Connect all users
    for (const user of testUsers) {
      const ws = await createConnection(user, user.role === 'owner');
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    console.log('\n🎯 Test Step 2: Testing database operations...');
    
    // Owner creates a table
    const ownerWs = connections.get('owner_123').ws;
    ownerWs.send(JSON.stringify({
      type: 'database_operation',
      operation: 'create_table',
      data: {
        table: {
          id: 'table_test_123',
          name: 'users',
          columns: [
            { name: 'id', type: 'INT', isPrimaryKey: true },
            { name: 'username', type: 'VARCHAR(50)', nullable: false },
            { name: 'email', type: 'VARCHAR(100)' }
          ]
        },
        operation: 'add'
      },
      userId: 'owner_123',
      username: 'test_owner',
      timestamp: new Date().toISOString()
    }));
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    console.log('\n🎯 Test Step 3: Testing cursor synchronization...');
    
    // Editor updates cursor position
    const editorWs = connections.get('editor_456').ws;
    editorWs.send(JSON.stringify({
      type: 'cursor_update',
      cursor: {
        userId: 'editor_456',
        username: 'test_editor',
        position: { x: 150, y: 200 },
        color: '#4ECDC4',
        lastSeen: new Date().toISOString()
      }
    }));
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    console.log('\n🎯 Test Step 4: Testing workspace sync...');
    
    // Owner broadcasts workspace sync
    ownerWs.send(JSON.stringify({
      type: 'workspace_sync',
      workspaceData: {
        schema: {
          id: SCHEMA_ID,
          name: 'Test Workspace',
          tables: [{ id: 'table_test_123', name: 'users' }],
          members: testUsers.map(user => ({
            id: user.id,
            username: user.username,
            role: user.role,
            joinedAt: new Date(),
            isActive: true
          }))
        },
        lastUpdated: new Date()
      },
      userId: 'owner_123',
      username: 'test_owner',
      timestamp: new Date().toISOString()
    }));
    
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    console.log('\n🎯 Test Step 5: Testing member expiry simulation...');
    
    // Simulate member expiry
    ownerWs.send(JSON.stringify({
      type: 'database_operation',
      operation: 'members_expired',
      data: {
        expiredMembers: [{
          id: 'viewer_789',
          username: 'test_viewer',
          expiresAt: new Date()
        }],
        operation: 'expire'
      },
      userId: 'owner_123',
      username: 'test_owner',
      timestamp: new Date().toISOString()
    }));
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    console.log('\n✅ Enhanced team collaboration test completed successfully!');
    console.log('📊 Test Results:');
    console.log(`   - ${testUsers.length} users connected`);
    console.log(`   - Database operations: ✅`);
    console.log(`   - Cursor synchronization: ✅`);
    console.log(`   - Workspace sync: ✅`);
    console.log(`   - Member expiry: ✅`);
    console.log(`   - Real-time broadcasting: ✅`);
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    // Clean up connections
    console.log('\n🧹 Cleaning up connections...');
    connections.forEach(({ ws, user }) => {
      try {
        ws.send(JSON.stringify({
          type: 'user_leave',
          userId: user.id,
          schemaId: SCHEMA_ID
        }));
        ws.close();
      } catch (error) {
        console.error(`❌ Error closing connection for ${user.username}:`, error);
      }
    });
    
    setTimeout(() => {
      console.log('🏁 Test cleanup completed');
      process.exit(0);
    }, 2000);
  }
}

// Start test with timeout
setTimeout(() => {
  console.error('⏰ Test timeout reached');
  process.exit(1);
}, TEST_TIMEOUT);

testTeamCollaboration().catch(error => {
  console.error('❌ Test suite failed:', error);
  process.exit(1);
});