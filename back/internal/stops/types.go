package stops

import (
	"fmt"
	"math/rand"

	"github.com/Bruoche/messagerie-tr/pkg/request"
	"github.com/gin-gonic/gin"
)

type Stop struct {
	ID   string
	Name string
}

func makeStop(id int, name string) Stop {
	return Stop{
		ID:   fmt.Sprintf("S31%03d", id),
		Name: name,
	}
}

var _ request.Loadable = &Stop{}

func (q *Stop) Load(c *gin.Context) error {
	id, err := request.RequireParam(c, "id")
	if err != nil {
		return err
	}
	for _, stop := range stops {
		if stop.ID == id {
			*q = stop
			return nil
		}
	}
	return &request.ErrorResponse{
		Code: 404,
		Err:  fmt.Sprintf("L'arrêt \"%s\" n'a pas été trouvé.", id),
	}
}

type Path struct {
	duration    minutes
	destination Stop
}
type Line struct {
	Name       string
	Start      Stop
	Path       []Path
	StartTimes []minutes
}

var _ request.Loadable = &Line{}

func RandomLine(name string, first Stop, stops ...Stop) Line {
	path := make([]Path, len(stops))
	for i, stop := range stops {
		path[i] = Path{
			duration:    minutes(5 + rand.Intn(20)),
			destination: stop,
		}
	}
	depart := At(6, minutes(rand.Intn(250)))
	frequency := 5 + rand.Intn(40)
	nbStarts := 5 + rand.Intn(15)
	starts := make([]minutes, nbStarts)
	for i := range nbStarts {
		starts[i] = depart + minutes(frequency*i)
	}
	return Line{
		Name:       name,
		Start:      first,
		StartTimes: starts,
		Path:       path,
	}
}

func (q *Line) Load(c *gin.Context) error {
	id, err := request.RequireParam(c, "id")
	if err != nil {
		return err
	}
	for _, line := range lines {
		if line.Name == id {
			*q = line
			return nil
		}
	}
	return &request.ErrorResponse{
		Code: 404,
		Err:  fmt.Sprintf("Line \"%s\" could not be found.", id),
	}
}

const StopTime = 1

func (l Line) StopsAt(id string) []minutes {
	pathDuration, serves := l.TimeTo(id)
	if !serves {
		return []minutes{}
	}
	passes := make([]minutes, len(l.StartTimes))
	for i, start := range l.StartTimes {
		passes[i] = start + pathDuration
	}
	return passes
}

func (l Line) TimeTo(id string) (minutes, bool) {
	pathTime := minutes(0)
	if l.Start.ID == id {
		return 0, true
	}
	for i, path := range l.Path {
		pathTime += path.duration
		if path.destination.ID == id {
			return pathTime + minutes((i+1)*StopTime), true
		}
	}
	return 0, false
}
