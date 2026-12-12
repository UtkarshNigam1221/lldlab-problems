// Package orders is the order service as the rest of the system (and the tests) use it.
package orders

// App is the order service as the rest of the system uses it:
//
//	Handle(method, path, body)  HTTP requests from the mobile app
//	OnPaymentEvent(event)       events from the payments team
//	Payments                    the payment provider (charges and refunds it was asked for)
type App struct {
	Payments *FakePaymentGateway
	router   *Router
	events   *PaymentEvents
}

func NewApp() *App {
	payments := NewFakePaymentGateway()
	service := NewOrderService(NewInMemoryOrderRepository(), payments)
	return &App{Payments: payments, router: NewRouter(service), events: NewPaymentEvents(service)}
}

func (a *App) Handle(method, path string, body map[string]any) (int, any) {
	return a.router.Handle(method, path, body)
}

func (a *App) OnPaymentEvent(event map[string]any) {
	a.events.Handle(event)
}
