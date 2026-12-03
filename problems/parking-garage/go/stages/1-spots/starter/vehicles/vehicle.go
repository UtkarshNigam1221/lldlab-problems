package vehicles

type Kind string

const (
	Motorcycle Kind = "motorcycle"
	Car        Kind = "car"
	Van        Kind = "van"
)

type Vehicle struct {
	Plate    string
	Kind     Kind
	Electric bool
}
