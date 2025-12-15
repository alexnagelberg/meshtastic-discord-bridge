import mqtt from 'mqtt'
import { fromBinary } from '@bufbuild/protobuf'
import { Mqtt, Mesh, Portnums } from '@meshtastic/protobufs'
import { EmbedBuilder, WebhookClient } from 'discord.js'

const mqttUser = ''
const mqttPass = ''
const mqttServer = ''
const mqttTopic = ''
const discordWebhookId = ''
const discordWebhookToken = ''

// MQTT connection
const client = mqtt.connect(`mqtt://${mqttServer}`, {
  username: mqttUser,
  password: mqttPass
})

// Discord webhook connection
const discordClient = new WebhookClient({ id: discordWebhookId, token: discordWebhookToken })

client.on('connect', () => {
  console.log('Connected to MQTT')

  client.subscribe(`${mqttTopic}/#`, (err) => {
    if (err) {
      console.error('Subscribe error:', err)
    } else {
      console.log(`Subscribed to ${mqttTopic}`)
    }
  })
})

client.on('message', (topic, payload) => {
  try {
    const user = topic.substring(mqttTopic.length + 1)    
    console.log(`Message received from: ${user}`)
    const envelope = fromBinary(Mqtt.ServiceEnvelopeSchema, payload)
    const packet = envelope.packet
    if (!packet) {
      console.warn("Received message but packet is invalid")
      return
    }

    // TODO: support encryption in future (encryption did not work like I thought and the message itself gets un/re-encrypted for MQTT)
    if (packet.payloadVariant?.case === 'encrypted') {
      console.warn('Received encrypted packet. Ignoring.')
      return
    }
    if (packet.payloadVariant?.case !== 'decoded') {
      console.warn('Not encrypted but not decoded either. Unsure what to do with packet and bailing.')
      return
    }

    if (packet.payloadVariant.value.portnum === Portnums.PortNum.TEXT_MESSAGE_APP) {
      console.log('Received text message.')

      const packetPayload = packet.payloadVariant.value.payload
      const textMessage = new TextDecoder().decode(packetPayload)
      console.log(`Decoded: ${textMessage}`)
      const embed = new EmbedBuilder().setTitle(user).setColor(0x00ffff).setDescription(textMessage)

      discordClient.send({
        content: `Message from ${mqttTopic}`,
        username: 'DerpBot 9000',
        embeds: [embed]
      })
    }

  } catch (err) {
    console.error('Failed to decode MQTT packet:', err)
  }
})

