package messaging

import "errors"

type TextMessage struct {
	To   string
	Text string
}

// SMSGateway sends text messages. This one keeps what it sent instead.
type SMSGateway struct {
	outbox []TextMessage
}

func NewSMSGateway() *SMSGateway { return &SMSGateway{} }

// Send fails with "No phone number" when there is nowhere to send to.
func (g *SMSGateway) Send(to, text string) error {
	if to == "" {
		return errors.New("No phone number")
	}
	g.outbox = append(g.outbox, TextMessage{To: to, Text: text})
	return nil
}

func (g *SMSGateway) Sent() []TextMessage { return append([]TextMessage{}, g.outbox...) }
