package main

import (
	"encoding/json"
	"time"

	"app/orders"
)

func lldlabTests() {
	at := func(iso string) func() time.Time {
		return func() time.Time {
			t, _ := time.Parse(time.RFC3339, iso)
			return t
		}
	}
	const wednesday10am = "2026-10-07T10:00:00Z"
	emailTexts := func(list []orders.Email) []string {
		out := []string{}
		for _, m := range list {
			out = append(out, m.Text)
		}
		return out
	}
	// failures flattens failures into [orderId, type, channel, error] rows.
	failures := func(s *orders.Shop) [][]string {
		out := [][]string{}
		for _, f := range s.Failures() {
			out = append(out, []string{f.OrderID, f.Type, f.Channel, f.Error})
		}
		return out
	}
	// body decodes a webhook's JSON body.
	body := func(p orders.Post) map[string]string {
		m := map[string]string{}
		json.Unmarshal([]byte(p.Body), &m)
		return m
	}
	// posted flattens posts into [url, type, orderId] rows.
	posted := func(s *orders.Shop) [][]string {
		out := [][]string{}
		for _, p := range s.Posts() {
			b := body(p)
			out = append(out, []string{p.URL, b["type"], b["orderId"]})
		}
		return out
	}

	shopAt := func(iso string) *orders.Shop {
		s := orders.NewShop(orders.Options{Now: at(iso)})
		s.AddCustomer("ana", orders.Contact{Email: "ana@example.com", Phone: "+15550001"})
		return s
	}

	test("a webhook gets the events it asked for", func() {
		s := shopAt(wednesday10am)
		s.AddWebhook("https://seller.example/hooks", []string{"shipped", "delivered"})
		s.PlaceOrder("o1", "ana", 2500)
		s.Ship("o1")
		s.Deliver("o1")
		posts := s.Posts()
		assertEqual(len(posts), 2)
		assertEqual(posts[0].URL, "https://seller.example/hooks")
		assertEqual(body(posts[0]), map[string]string{"type": "shipped", "orderId": "o1"})
		assertEqual(posts[1].URL, "https://seller.example/hooks")
		assertEqual(body(posts[1]), map[string]string{"type": "delivered", "orderId": "o1"})
	})
	test("webhooks are called in the order they were added", func() {
		s := shopAt(wednesday10am)
		s.AddWebhook("https://b.example", []string{"placed"})
		s.AddWebhook("https://a.example", []string{"placed", "cancelled"})
		s.PlaceOrder("o1", "ana", 2500)
		s.Cancel("o1")
		assertEqual(posted(s), [][]string{
			{"https://b.example", "placed", "o1"},
			{"https://a.example", "placed", "o1"},
			{"https://a.example", "cancelled", "o1"},
		})
	})
	test("a removed webhook gets nothing more", func() {
		s := shopAt(wednesday10am)
		id := s.AddWebhook("https://seller.example/hooks", []string{"placed"})
		s.PlaceOrder("o1", "ana", 2500)
		s.RemoveWebhook(id)
		s.PlaceOrder("o2", "ana", 2500)
		assertEqual(posted(s), [][]string{{"https://seller.example/hooks", "placed", "o1"}})
	})
	test("a failing webhook does not stop the others", func() {
		s := shopAt(wednesday10am)
		s.AddWebhook("http://insecure.example", []string{"placed"})
		s.AddWebhook("https://seller.example/hooks", []string{"placed"})
		s.PlaceOrder("o1", "ana", 2500)
		assertEqual(posted(s), [][]string{{"https://seller.example/hooks", "placed", "o1"}})
		assertEqual(failures(s), [][]string{{"o1", "placed", "webhook:wh1", "Only https URLs are allowed"}})
		assertEqual(emailTexts(s.Emails()), []string{"Order o1 confirmed"})
		assertEqual(len(s.Analytics()), 1)
	})
	test("at night the shipping update goes by email", func() {
		s := shopAt("2026-10-07T22:30:00Z")
		s.PlaceOrder("o1", "ana", 2500)
		s.Ship("o1")
		assertEqual(s.Texts(), []orders.TextMessage{})
		assertEqual(emailTexts(s.Emails()), []string{"Order o1 confirmed", "Order o1 is on its way"})
	})
	test("quiet hours run from 21:00 to 08:00 UTC", func() {
		textsAt := func(iso string) int {
			s := shopAt(iso)
			s.PlaceOrder("o1", "ana", 2500)
			s.Ship("o1")
			return len(s.Texts())
		}
		got := []int{}
		for _, iso := range []string{"2026-10-07T07:59:59Z", "2026-10-07T08:00:00Z", "2026-10-07T20:59:59Z", "2026-10-07T21:00:00Z"} {
			got = append(got, textsAt(iso))
		}
		assertEqual(got, []int{0, 1, 1, 0})
	})
}
