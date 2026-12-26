import React from 'react';
import { Icon, Image, Ref } from 'semantic-ui-react';

const SECONDS_PER_SLIDE = 4;
const SECONDS_UNTIL_RESUMED = 10;

// Slides can be swiped, as they are a row that scrolls sideways and snaps to each of them.
// They advance by themselves, and pause for a while whenever the user takes over.
class ScreenshotSlideshow extends React.Component {
  state = { active: 0 };

  componentDidMount() {
    this.advanceAfter(SECONDS_PER_SLIDE);
  }

  componentWillUnmount() {
    clearTimeout(this.timer);
  }

  advanceAfter(seconds) {
    clearTimeout(this.timer);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    this.timer = setTimeout(() => {
      this.goTo((this.state.active + 1) % this.props.screenshots.length);
      this.advanceAfter(SECONDS_PER_SLIDE);
    }, seconds * 1000);
  }

  pause = () => this.advanceAfter(SECONDS_UNTIL_RESUMED);

  // Distance to scroll for a slide to be in the center, where the first one starts
  offset = (index) => this.row.children[index].offsetLeft - this.row.children[0].offsetLeft;

  goTo(index) {
    this.row.scrollTo({ left: this.offset(index), behavior: 'smooth' });
  }

  handleScroll = () => {
    const active = Math.round(this.row.scrollLeft / this.offset(1));
    if (active !== this.state.active) {
      this.setState({ active });
    }
  };

  handleSelect = (index) => {
    this.pause();
    this.goTo(index);
  };

  render() {
    const { screenshots } = this.props;
    const { active } = this.state;
    return (
      <div className='screenshot-slideshow'>
        <Ref innerRef={el => this.row = el}>
          <Image.Group size='small' onScroll={this.handleScroll} onTouchStart={this.pause} onTouchEnd={this.pause}
            onMouseDown={this.pause} onWheel={this.pause}>
            {
              screenshots.map(({ src, alt }, i) => <Image src={src} alt={alt} key={src} disabled={i !== active} />)
            }
          </Image.Group>
        </Ref>
        {
          screenshots.map(({ src }, i) => (
            <Icon link name='circle' size='small' key={src} disabled={i !== active}
              title={`Screenshot ${i + 1} of ${screenshots.length}`} onClick={() => this.handleSelect(i)} />
          ))
        }
      </div>
    );
  }
}

export default ScreenshotSlideshow;
