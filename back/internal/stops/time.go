package stops

import "fmt"

const MinsPerHours = 60

type minutes int

func At(hour int, mins minutes) minutes {
	return minutes(hour*MinsPerHours) + mins
}

func (mins minutes) ToString() string {
	hours := mins / MinsPerHours
	format := "%dh%02d"
	days := hours / 24
	if days > 0 {
		format = fmt.Sprintf("%dj", days) + "%02dh%02d"
	}
	return fmt.Sprintf(format, hours%24, mins%MinsPerHours)
}
