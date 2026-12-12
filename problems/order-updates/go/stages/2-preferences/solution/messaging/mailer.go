package messaging

type Email struct {
	To   string
	Text string
}

// Mailer sends email. This one keeps what it sent instead.
type Mailer struct {
	outbox []Email
}

func NewMailer() *Mailer { return &Mailer{} }

func (m *Mailer) Send(to, text string) { m.outbox = append(m.outbox, Email{To: to, Text: text}) }

func (m *Mailer) Sent() []Email { return append([]Email{}, m.outbox...) }
